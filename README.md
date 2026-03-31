The README needs updates as there are several discrepancies between the documentation and the actual codebase. Here's a corrected README:

# Indiranagar API Gateway - Resilience Challenge

## Scenario
You are a Senior Middleware Engineer at a high-growth fintech startup in Indiranagar. Our API Gateway is the entry point for millions of transactions. Currently, we use a Redis-based Rate Limiter to protect our internal services.

During a recent traffic surge, our Redis cluster became overloaded and experienced intermittent timeouts. Instead of failing gracefully, our entire API Gateway crashed with unhandled exceptions, leading to a 45-minute outage. In the startup world of Indiranagar, 45 minutes of downtime is an eternity of lost revenue.

## The Technical Debt
The current `rateLimiter.js` middleware assumes Redis is always available. It lacks **Error Boundaries** and does not handle connection timeouts or Redis failures properly.

When the Redis client throws an error during `client.get()`, `client.incr()`, or `client.expire()` operations, it bubbles up as an unhandled promise rejection and can crash the Node.js process. This is a violation of **Resilient System Design** principles.

## Your Task: "Fail-Open" Implementation
Refactor the middleware to implement a **Resilient Fail-Open** pattern. If the rate-limiter cannot communicate with Redis, it should not crash the system. Instead, it should log the failure and allow the request to proceed.

### Requirements:
1. **Non-Blocking Logic**: Wrap Redis calls (`client.get()`, `client.incr()`, `client.expire()`) in try-catch blocks
2. **Graceful Degradation**: If Redis operations fail:
   - Log a `warn` level error
   - Inject a custom header: `x-ratelimit-status: FAIL_OPEN`
   - Call `next()` to allow the request to reach the upstream service
3. **Correct Response Codes**: 
   - Return `429 Too Many Requests` *only* if Redis is healthy and the limit (10 requests) is exceeded
   - Proceed to next middleware if Redis is down (fail-open behavior)

## Installation

```bash
npm install
```

### Dependencies
- `express`: ^4.18.2 - Web framework
- `redis`: ^4.6.10 - Redis client

### Dev Dependencies
- `mocha`: ^10.2.0 - Testing framework
- `supertest`: ^6.3.3 - HTTP assertions

## Usage

### Start the server
```bash
npm start
```

The server runs on port 3000 by default.

### Test the API
```bash
# Normal request
curl -H "x-user-id: user123" http://localhost:3000/api/transactions

# Test rate limiting (make 11+ requests quickly)
for i in {1..12}; do curl -H "x-user-id: user123" http://localhost:3000/api/transactions; done
```

## Current Code Structure

```
├── src/
│   ├── rateLimiter.js    # Main middleware (NEEDS FIXING)
│   └── server.js         # Express server setup
├── starter/              # Template files
│   ├── package.json
│   └── src/
├── verifier/
│   └── resilience.test.js # Test suite for resilience
└── package.json
```

## Current Vulnerability

The `rateLimiter.js` middleware will crash on Redis failures because:

1. **Unhandled Promise Rejections**: `await client.get(key)`, `await client.incr(key)`, and `await client.expire(key)` are not wrapped in try-catch
2. **No Fallback Logic**: When Redis is unavailable, the middleware has no graceful degradation path
3. **Process Termination**: Unhandled promise rejections can terminate the Node.js process

## Rate Limiting Logic

- **Rate Limit**: 10 requests per user per 60-second window
- **User Identification**: Via `x-user-id` header (defaults to 'anonymous')
- **Redis Key Pattern**: `rate_limit:${userId}`
- **Response**: 429 status with `{"error": "Too Many Requests"}` when exceeded

## Success Criteria

Your implementation must:
- **Process Continuity**: Handle Redis `ECONNREFUSED` errors without crashing
- **Header Injection**: Add `x-ratelimit-status: FAIL_OPEN` header during Redis failures
- **Latency Consistency**: Error handling overhead < 5ms
- **Fail-Open Behavior**: Allow requests through when Redis is unavailable

## Testing

The verifier includes tests that simulate Redis failures. Your middleware should pass the resilience test by implementing proper error boundaries.

## The Scale-Up (Discussion Points)

- **Circuit Breaker Pattern**: Stop trying Redis after consecutive failures
- **Fallback In-Memory Limiter**: Local LRU-cache as secondary defense
- **Observability**: SRE alerts when in FAIL_OPEN mode
- **Metrics**: Track fail-open events and Redis health

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Redis (with resilience requirements)
- **Testing**: Mocha + Supertest