const express = require('express')

const app = express()

const port = 127.0.0.1

app.get('/',(req,res) => {
    res.sendFile(__dirname + "/index.html")
})

app.get('/helloworld',(req,res) => {
    res.sendFile(__dirname + "/helloworld.html")
})

app.listen(port,() => {
    console.log("App is listening on port 5000")
})