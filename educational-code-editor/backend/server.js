const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Use CORS middleware
app.use(cors({
    origin: 'http://localhost:3001', // Replace with your frontend's URL
    methods: ['GET', 'POST']
}));

const io = new Server(server, {
    cors: {
        origin: 'http://localhost:3001', // Replace with your frontend's URL
        methods: ['GET', 'POST']
    }
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('joinSession', (sessionId) => {
        socket.join(sessionId);
        console.log(`User joined session ${sessionId}`);
    });

    socket.on('editorChange', ({ sessionId, content }) => {
        socket.to(sessionId).emit('editorUpdate', content);
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
