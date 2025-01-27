import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";  // For authentication


const firebaseConfig = {
    apiKey: "AIzaSyAMP4Pq0E2YT1bnTkkIvkQQvphZp5wTm74",
    authDomain: "capstone-project-education.firebaseapp.com",
    projectId: "capstone-project-education",
    storageBucket: "capstone-project-education.firebasestorage.app",
    messagingSenderId: "979229861755",
    appId: "1:979229861755:web:c66ec249d4f36118d7ffde",
    measurementId: "G-RN54VREQ6J"
  };

const app = initializeApp(firebaseConfig);

const db = getFirestore(app)

const auth = getAuth(app);

// Function for creating a user
const createUser = async (email, password, firstName, lastName, isTeacher, courses) => {
  try {
    // Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    return { success: true, message: "User created successfully!" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Function for user login
const loginUser = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
    } catch (error){
      return { success: false, error: error.message };
    }
};

// Export functions and db for use in other parts of the app
export { db, auth, createUser, loginUser };