const request = require('supertest');
const app = require('../src/app'); // The student's app

describe('API Gateway Resilience (Fail-Open)', () => {
    it('should allow traffic even when Redis is "down"', async () => {
        // We simulate Redis failure by blocking the connection in the test setup if needed,
        // but the practical task is for the student to implement a try-catch/fallback.

        const response = await request(app)
            .get('/api/resource')
            .set('X-Simulate-Redis-Error', 'true'); // Custom header to trigger simulated failure

        expect(response.status).toBe(200);
        expect(response.body.message).toBeDefined();
        expect(response.headers['x-ratelimit-status']).toBe('FAIL_OPEN');
    });

    it('should rate-limit normally when Redis is healthy', async () => {
        const response = await request(app).get('/api/resource');
        expect(response.status).toBe(200);
        expect(response.headers['x-ratelimit-remaining']).toBeDefined();
    });
});
