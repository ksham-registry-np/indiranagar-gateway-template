# Challenge: Indiranagar API Gateway Audit (Resilience Middleware)

## Scenario
You are a Senior Middleware Engineer at a high-growth fintech startup in Indiranagar. Our API Gateway is the entry point for millions of transactions. Currently, we use a Redis-based Rate Limiter to protect our internal services.

During a recent traffic surge, our Redis cluster became overloaded and experienced intermittent timeouts. Instead of failing gracefully, our entire API Gateway crashed with unhandled exceptions, leading to a 45-minute outage. In the startup world of Indiranagar, 45 minutes of downtime is an eternity of lost revenue.

## The Technical Debt
The current `rateLimiter.js` middleware assumes Redis is always available. It lacks **Error Boundaries** and does not handle connection timeouts or refutations. 

When the Redis client throws an error, it bubbles up and crashes the Node.js process. This is a violation of the **Resilient System Design** principles.

## Your Task: "Fail-Open" Implementation
Refactor the middleware to implement a **Resilient Fail-Open** pattern. If the rate-limiter cannot communicate with Redis, it should not crash the system. Instead, it should log the failure and allow the request to proceed.

### Requirements:
1.  **Non-Blocking Logic**: Wrap Redis calls in a try-catch block or use a safe error-handling wrapper.
2.  **Graceful Degradation**: If Redis is down:
    *   Log a `warn` level error.
    *   Inject a custom header: `x-ratelimit-status: FAIL_OPEN`.
    *   Call `next()` to allow the request to reach the upstream service.
3.  **Correct Response Codes**: 
    *   Return `429 Too Many Requests` *only* if Redis is healthy and the limit is exceeded.
    *   Return `200 OK` (or proceed to next) if Redis is down.

## The Scale-Up (Stretch Goals)
*In a real tech round, we would discuss these next steps:*
- **Circuit Breaker Pattern**: If Redis fails 5 times in a row, how do we stop trying to connect for a "cool-down" period to avoid wasting CPU cycles?
- **Fallback In-Memory Limiter**: If Redis is down, should we transition to a local LRU-cache based limiter as a secondary defense?
- **Observability**: How would you alert the SRE team when the "Fail-Open" mode is active?

## Success Criteria
- **Process Continuity**: The automated evaluator will mock a Redis `ECONNREFUSED` error; your gateway must NOT crash.
- **Header Injection**: Verify that the `FAIL_OPEN` header is present during failures.
- **Latency Consistency**: The error handling logic must not add more than 5ms of overhead.

---

## Starter Code (Node.js/Express)
- `rateLimiter.js`: The middleware where you'll implement the resilience logic.
- `server.js`: The Express server bootstrap.
- `package.json`: Dependencies (Express, Generic-Pool, etc.)
