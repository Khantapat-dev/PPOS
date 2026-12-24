// Small single-process limiter. Use a shared Redis-backed limiter before multi-instance deployment.
export function loginRateLimit({ windowMs = 15 * 60 * 1000, max = Number(process.env.LOGIN_RATE_LIMIT) || 60 } = {}) {
  const buckets = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, value] of buckets) if (value.until <= now) buckets.delete(key);
  }, windowMs);
  cleanup.unref();
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.until <= now) {
      if (buckets.size >= 20000 && !bucket) return res.status(429).json({ success: false, message: "Too many login attempts; retry later" });
      bucket = { count: 0, until: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count++;
    if (bucket.count > max) {
      res.set("Retry-After", String(Math.ceil((bucket.until - now) / 1000)));
      return res.status(429).json({ success: false, message: "Too many login attempts; retry later" });
    }
    next();
  };
}
