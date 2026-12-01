type LoginThrottleEntry = {
  failedAttempts: number;
  windowResetAt: number;
  cooldownUntil: number;
};

type ActionRateLimitEntry = {
  count: number;
  resetAt: number;
};

const globalForRateLimit = globalThis as typeof globalThis & {
  attendanceLoginThrottle?: Map<string, LoginThrottleEntry>;
  attendanceActionThrottle?: Map<string, ActionRateLimitEntry>;
};

const loginStore = globalForRateLimit.attendanceLoginThrottle ?? new Map<string, LoginThrottleEntry>();
globalForRateLimit.attendanceLoginThrottle = loginStore;

const actionStore = globalForRateLimit.attendanceActionThrottle ?? new Map<string, ActionRateLimitEntry>();
globalForRateLimit.attendanceActionThrottle = actionStore;

const MAX_STORE_SIZE = 2000;

function extractValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const candidate = raw.split(",")[0]?.trim();
  if (!candidate || candidate.length > 64) return null;
  // Validasi format dasar IPv4 / IPv6 agar spoofing string acak tidak lolos
  if (/^[0-9a-fA-F:.]+$/.test(candidate)) {
    return candidate;
  }
  return null;
}

export function getClientAddressFromHeaders(headersList: Headers): string {
  return (
    extractValidIp(headersList.get("x-vercel-forwarded-for")) ??
    extractValidIp(headersList.get("cf-connecting-ip")) ??
    extractValidIp(headersList.get("x-real-ip")) ??
    extractValidIp(headersList.get("x-forwarded-for")) ??
    "unknown"
  );
}

export function getClientAddress(request: Request) {
  return getClientAddressFromHeaders(request.headers);
}

function pruneExpiredEntries() {
  const now = Date.now();
  if (loginStore.size > MAX_STORE_SIZE) {
    for (const [k, v] of loginStore.entries()) {
      if (v.windowResetAt <= now) loginStore.delete(k);
    }
  }
  if (actionStore.size > MAX_STORE_SIZE) {
    for (const [k, v] of actionStore.entries()) {
      if (v.resetAt <= now) actionStore.delete(k);
    }
  }
}

export function consumeActionRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfter: number } {
  pruneExpiredEntries();
  const now = Date.now();
  const current = actionStore.get(key);
  const entry =
    !current || current.resetAt <= now
      ? { count: 0, resetAt: now + windowMs }
      : current;

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  actionStore.set(key, entry);
  return { allowed: true, retryAfter: 0 };
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

function getLoginEntry(key: string) {
  pruneExpiredEntries();
  const now = Date.now();
  const current = loginStore.get(key);

  if (!current || current.windowResetAt <= now) {
    const freshEntry = {
      failedAttempts: 0,
      windowResetAt: now + LOGIN_WINDOW_MS,
      cooldownUntil: 0,
    };
    loginStore.set(key, freshEntry);
    return freshEntry;
  }

  return current;
}

export function getLoginThrottleStatus(key: string) {
  const now = Date.now();
  const entry = getLoginEntry(key);

  if (entry.cooldownUntil > now) {
    return {
      allowed: false,
      retryAfter: Math.ceil((entry.cooldownUntil - now) / 1000),
      attemptsRemaining: Math.max(0, MAX_LOGIN_ATTEMPTS - entry.failedAttempts),
    };
  }

  if (entry.failedAttempts >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfter: Math.ceil((entry.windowResetAt - now) / 1000),
      attemptsRemaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfter: 0,
    attemptsRemaining: MAX_LOGIN_ATTEMPTS - entry.failedAttempts,
  };
}

export function recordLoginFailure(key: string) {
  const now = Date.now();
  const entry = getLoginEntry(key);
  entry.failedAttempts += 1;

  // Tiga percobaan awal diberi kesempatan; setelah kegagalan ke-3 mulai cooldown 15 detik, lalu 30 detik.
  const cooldownSeconds =
    entry.failedAttempts < 3 ? 0 : entry.failedAttempts === 3 ? 15 : 30;
  entry.cooldownUntil = cooldownSeconds > 0 ? now + cooldownSeconds * 1000 : 0;
  loginStore.set(key, entry);

    return {
      cooldownSeconds,
      attemptsRemaining: Math.max(0, MAX_LOGIN_ATTEMPTS - entry.failedAttempts),
      initialAttemptsRemaining: Math.max(0, 3 - entry.failedAttempts),
    };
}

export function recordLoginSuccess(key: string) {
  loginStore.delete(key);
}
