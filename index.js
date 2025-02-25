const express = require('express');
const app = express();

// Use port 5000 or the environment variable PORT (Fly.io sets this automatically)
const port = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

app.get('/helloworld', (req, res) => {
    res.sendFile(__dirname + "/helloworld.html");
});

// Listen on 0.0.0.0 to accept external connections
app.listen(port, '0.0.0.0', () => {
    console.log(`App is listening on port ${port}`);
});
