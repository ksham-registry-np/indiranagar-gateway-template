const redis = require('redis');

// In a real scenario, this would come from env vars
const client = redis.createClient({
    url: 'redis://localhost:6379',
    socket: {
        reconnectStrategy: false // Disable reconnect to simulate failure faster
    }
});

client.on('error', (err) => {
    // VULNERABILITY: If this handler is missing or doesn't prevent bubble-up,
    // some Redis clients might still throw unhandled exceptions.
    console.error('Redis Client Error', err);
});

// Mock connection logic (async)
(async () => {
    try {
        await client.connect();
    } catch (e) {
        console.error("Initial Redis connection failed. Gateway might be unstable.");
    }
})();

/**
 * RATE LIMITER MIDDLEWARE
 * VULNERABILITY: This implementation crashes the process if Redis is down
 * or times out because it doesn't have an error boundary around 'client.get()'.
 */
const rateLimiter = async (req, res, next) => {
    const userId = req.headers['x-user-id'] || 'anonymous';
    const key = `rate_limit:${userId}`;

    // CHECK: Get current count from Redis
    // If Redis is down, this call will throw/reject.
    const currentRequestCount = await client.get(key);

    if (currentRequestCount && parseInt(currentRequestCount) > 10) {
        return res.status(429).json({ error: "Too Many Requests" });
    }

    // UPDATE: Increment count
    await client.incr(key);
    await client.expire(key, 60);

    next();
};

module.exports = rateLimiter;
