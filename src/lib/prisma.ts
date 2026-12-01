import { Pool } from 'pg';
import { PrismaClient, Prisma } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

export { Prisma };

const READ_OPERATIONS = new Set([
  'findUnique',
  'findUniqueOrThrow',
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
]);

function normalizeConnectionString(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const sslmode = parsed.searchParams.get('sslmode');
    if (
      (sslmode === 'require' || sslmode === 'prefer' || sslmode === 'verify-ca') &&
      !parsed.searchParams.has('uselibpqcompat')
    ) {
      // Hindari SECURITY WARNING pg-connection-string dengan mode eksplisit verify-full
      parsed.searchParams.set('sslmode', 'verify-full');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function isTransientConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as { code?: unknown; message?: unknown };
  const code = typeof errObj.code === 'string' ? errObj.code : '';
  const msg = typeof errObj.message === 'string' ? errObj.message : '';

  if (
    code === 'P1001' ||
    code === 'P1017' ||
    code === 'P2028' ||
    code === 'ECONNRESET' ||
    code === 'ETIMEDOUT'
  ) {
    return true;
  }

  return (
    msg.includes('Client network socket disconnected before secure TLS connection was established') ||
    msg.includes('Connection terminated unexpectedly') ||
    msg.includes('Connection terminated due to connection timeout') ||
    msg.includes('Unable to start a transaction in the given time') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('socket hang up')
  );
}

const rawConnectionString = process.env.DATABASE_URL || 'postgresql://build:build@localhost/build';
const connectionString = normalizeConnectionString(rawConnectionString);

function createPrismaClient(pool: Pool) {
  const adapter = new PrismaPg(pool);
  const baseClient = new PrismaClient({
    adapter,
    transactionOptions: {
      maxWait: 15000,
      timeout: 15000,
    },
  });

  return baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, args, query }) {
          if (!READ_OPERATIONS.has(operation)) {
            return query(args);
          }

          const maxAttempts = 3;
          let lastError: unknown;
          for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
              return await query(args);
            } catch (err) {
              lastError = err;
              if (!isTransientConnectionError(err) || attempt === maxAttempts) {
                throw err;
              }
              await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
            }
          }
          throw lastError;
        },
      },
    },
  });
}

type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as {
  pgPool: Pool | undefined;
  prisma: ExtendedPrismaClient | undefined;
};

const pool =
  globalForPrisma.pgPool ??
  new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 30000,
    idleTimeoutMillis: 25000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  });

if (!globalForPrisma.pgPool) {
  pool.on('error', (err) => {
    console.error('PostgreSQL pool idle error:', err.message);
  });
  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.pgPool = pool;
  }
}

const hasRequiredModels = (client: unknown): boolean => {
  if (!client || typeof client !== 'object') return false;
  return 'studentCardCollection' in client && 'studentReportNote' in client;
};

export const prisma: ExtendedPrismaClient =
  globalForPrisma.prisma && hasRequiredModels(globalForPrisma.prisma)
    ? globalForPrisma.prisma
    : createPrismaClient(pool);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
