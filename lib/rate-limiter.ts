// Simple in-memory rate limiter for API routes

type RateLimitRecord = {
  count: number
  resetAt: number
}

const rateLimits: Record<string, RateLimitRecord> = {}

// Rate limit configuration
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const DEFAULT_RATE_LIMIT = 10 // 10 requests per minute

export function getRateLimitStatus(
  userId: string,
  limit = DEFAULT_RATE_LIMIT,
): {
  isLimited: boolean
  remaining: number
  resetAt: number
} {
  const now = Date.now()

  // Initialize or reset expired rate limit record
  if (!rateLimits[userId] || rateLimits[userId].resetAt < now) {
    rateLimits[userId] = {
      count: 0,
      resetAt: now + RATE_LIMIT_WINDOW,
    }
  }

  const record = rateLimits[userId]
  const isLimited = record.count >= limit
  const remaining = Math.max(0, limit - record.count)

  return {
    isLimited,
    remaining,
    resetAt: record.resetAt,
  }
}

export function incrementRateLimit(userId: string): void {
  const now = Date.now()

  // Initialize if not exists
  if (!rateLimits[userId]) {
    rateLimits[userId] = {
      count: 0,
      resetAt: now + RATE_LIMIT_WINDOW,
    }
  }

  // Reset if expired
  if (rateLimits[userId].resetAt < now) {
    rateLimits[userId] = {
      count: 0,
      resetAt: now + RATE_LIMIT_WINDOW,
    }
  }

  // Increment count
  rateLimits[userId].count += 1
}

