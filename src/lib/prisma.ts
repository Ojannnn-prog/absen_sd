import { PrismaClient, Prisma } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

export { Prisma };

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL || "postgresql://build:build@localhost/build";

const adapter = new PrismaPg({
  connectionString,
});

const hasRequiredModels = (client: any): boolean => {
  if (!client) return false;
  return 'studentCardCollection' in client;
};

export const prisma = (globalForPrisma.prisma && hasRequiredModels(globalForPrisma.prisma))
  ? globalForPrisma.prisma
  : new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
