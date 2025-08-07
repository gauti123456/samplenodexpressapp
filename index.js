const express = require('express');
const app = express();

// Use environment PORT if provided (e.g., by cloud platforms); fallback to 5000
const port = process.env.PORT ? Number(process.env.PORT) : 5000;

/**
 * GET /
 * Serves the root HTML page.
 */
app.get('/', (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

/**
 * GET /helloworld
 * Serves the hello world HTML page.
 */
app.get('/helloworld', (req, res) => {
    res.sendFile(__dirname + "/helloworld.html");
});

// Listen on 0.0.0.0 to accept external connections
app.listen(port, () => {
    console.log(`App is listening on port ${port}`);
});
