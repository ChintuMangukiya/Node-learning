const http = require('http');
// const express = require('express');

const data = JSON.stringify({ name: "Rahul", age: 22 });
const mysql = require('mysql2');


const server = http.createServer((req, res) => {
    res.writeHead(200, {'Content-Type': 'application/json'});
    debugger;

    console.log(data);
    res.end('{"name":"Rahul","age":22}');
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000/');
});