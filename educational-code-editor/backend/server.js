const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const serviceAccount = require("./secretKeys.json");

initializeApp({
    credential: cert(serviceAccount),
    databaseURL: "capstone-project-education.firebaseio.com"
  });

const db = getFirestore(); 

app.get("/allusers", async (req,res) => {
    let users = db.collection('users');
    let response = await users.get();
    let responseArr = [];
    response.forEach(doc =>{
        newJson = doc.data();
        newJson.email = doc.id
        delete newJson.isTeacher
        delete newJson.courses  
        responseArr.push(newJson);
    })
    res.send(responseArr)
})

app.get("/allCourses", async (req,res) => {
    let users = db.collection('courses');
    let response = await users.get();
    let responseArr = [];
    response.forEach(doc =>{
        responseArr.push(doc.id);
    })
    res.send(responseArr)
})

app.get("/userCourse/:id", async (req,res) => {
    let users = db.collection('users').doc(req.params.id);
    let response = await users.get();
    res.send(response.data().courses)
})

app.get("/userType/:id", async (req,res) => {
    let users = db.collection('users').doc(req.params.id);
    let response = await users.get();
    res.send(response.data().isTeacher ? "Teacher" : "Student")
})

app.get("/courseAssignments/:id", async (req,res) => {
    let users = db.collection('courses').doc(req.params.id);
    let response = await users.get();
    res.send(response.data().assignments)
})

app.listen(5000, () => {
    console.log("Server started on port 5000")
})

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