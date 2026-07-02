const express = require('express');
const http = require('http');
const path = require('path');
const socketio = require('socket.io');
const handleMessage = require('./utils/messageHandler');
const { joinUser, getCurrentUser, userLeaves } = require('./utils/userHandler');


let app = express();
let server = http.createServer(app);
let io = socketio(server);
let admin = 'Administrator';

app.use(express.static(path.join(__dirname, 'public')));

let sessions = [];
//let dataURL = [];

// Connection
io.on("connect", (socket) => {

    // Initialization
    sessions.push(socket);

    // Whiteboard disconnect function
    socket.on('disconnect', () => {
        sessions = sessions.filter((con) => con.id !== socket.id);
    });

    // Clearing canvas on other clients
    socket.on('clearCanvas', () => {
        sessions.forEach(con => {
            // Only broadcast the data to OTHER users except you
            if (con.id !== socket.id) {
                con.emit('onClearCanvas');
            }
        });
    });

    // Whiteboard user is drawing function
    socket.on('draw', (data) => {
        // Draw to clients
        sessions.forEach(con => {
            // Only broadcast the data to OTHER users except you
            if (con.id !== socket.id) {
                con.emit('ondraw', {x : data.x, y: data.y});
            }
        });
    });

    // Change color to clients (hard-coded)
    socket.on('changeColorBlack', () => {
        socket.broadcast.emit('onChangeColorBlack');
    });
    socket.on('changeColorGreen', () => {
        socket.broadcast.emit('onChangeColorGreen');
    });
    socket.on('changeColorBlue', () => {
        socket.broadcast.emit('onChangeColorBlue');
    });
    socket.on('changeColorYellow', () => {
        socket.broadcast.emit('onChangeColorYellow');
    });
    /*
    socket.on('changeColorPurple', () => {
        socket.broadcast.emit('onChangeColorPurple');
    });
    */
    socket.on('changeColorRed', () => {
        socket.broadcast.emit('onChangeColorRed');
    });
    

    // Prevents creating a path between two separate strokes on clients
    socket.on('mouseDown', (data) => {
        sessions.forEach(con => {
            // Only broadcast the data to OTHER users except you
            if (con.id !== socket.id) {
                con.emit('onMouseDown', {x : data.x, y: data.y});
            }
        });
    });

    // Chatroom socket functions
    socket.on('joinChat', (username) => {
        // Do joinchat things
        let user = joinUser(socket.id, username);
        socket.emit('message', handleMessage(admin, "Welcome to the chat!"));
        socket.broadcast.emit('message', handleMessage(admin, `${username} has joined the chat!`));
    })

    socket.on('message', (message) => {
        // Do message things
        let user = getCurrentUser(socket.id);
        io.emit('message', handleMessage(user.username, message));
    })

    socket.on('disconnect', function() {
        // Do disconnect things
        let user = userLeaves(socket.id);
        if(user) {
            io.emit('message', handleMessage(admin, `${user.username} has left the chat!`));
        }
    })
});


app.get('/chat', function(req, res) {
    res.sendFile(path.join(__dirname, 'chat/chat.html'));
});

app.get('/test', function(req, res) {
    res.sendFile(path.join(__dirname, './chat/chat.html'));
});


let PORT = 3000 || process.env.PORT;

server.listen(PORT, function() {
    console.log('Listening for requests on port '+ PORT);
});

