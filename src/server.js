const express = require('express');
const rateLimiter = require('./rateLimiter');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiter middleware
app.use(rateLimiter);

app.get('/api/transactions', (req, res) => {
    res.json({
        status: "SUCCESS",
        data: [
            { id: 1, amount: 500, merchant: "Indiranagar Cafe" },
            { id: 2, amount: 1200, merchant: "HSR Layout Store" }
        ]
    });
});

app.listen(PORT, () => {
    console.log(`Indiranagar API Gateway running on port ${PORT}`);
});
