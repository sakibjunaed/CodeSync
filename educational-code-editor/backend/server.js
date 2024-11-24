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

app.use(express.json());
app.use(express.urlencoded({extended:true}))

const db = getFirestore();  
app.post('/createUser', async (req,res) => {
    const id = req.body.email;
    const userJson = {
        firstName : req.body.firstName,
        lastName : req.body.lastName,
        password : req.body.password,
        isTeacher : req.body.isTeacher,
        courses : req.body.courses
    }
    const response = db.collection("users").doc(id).set(userJson);
    res.send(response)
})

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const userRef = db.collection("users").doc(email);
        const userDoc = await userRef.get();
        if (!userDoc.exists) {
            return res.status(404).json({ error: "User not found" });
        }
        const user = userDoc.data();
        const isPasswordValid = await password === user.password;
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        res.json({
            message: "Login successful",
            user: {
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                isTeacher: user.isTeacher,
            },
        });
    }catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})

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

// app.listen(5000, () => {
//     console.log("Server started on port 5000")
// })

// Use CORS middleware
app.use(cors({
    origin: 'http://localhost:3000', // Replace with your frontend's URL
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

server.listen(5000, () => {
    console.log('Server running on http://localhost:5000');
});