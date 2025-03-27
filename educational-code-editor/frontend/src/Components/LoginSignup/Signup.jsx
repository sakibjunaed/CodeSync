import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Signup.css';
import bcrypt from 'bcryptjs';  // Import bcrypt for password hashing
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { loginUser, createUser } from '../../Firebase/firebase';
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, db } from "../../Firebase/firebase";

const Signup = (props) => {
  const [action, setAction] = useState("Sign in");
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: '',
  });

  useEffect(() => {
    setAction(props.action);
  }, [props.action]);
  const [errors, setErrors] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSignInClickGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
  
      // Check if user exists in Firestore
      const userRef = doc(db, "users", user.email);
      const userDoc = await getDoc(userRef);
  
      if (!userDoc.exists()) {
        setErrors("No account found. Please sign up first.");
        return;
      }
  
      const userData = userDoc.data();
  
      console.log("Google Sign-In successful.");
      if (userData.isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard", { state: { email: user.email } });
      }
    } catch (error) {
      console.error("Google Sign-In error:", error.message);
      setErrors("Error signing in with Google: " + error.message);
    }
  };

  const handleSignUpClickGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
  
      // Check if user exists in Firestore
      const userRef = doc(db, "users", user.email);
      const userDoc = await getDoc(userRef);
  
      if (userDoc.exists()) {
        setErrors("An account with this email already exists.");
        return;
      }
  
      // If new user, prompt for role selection (you might need a UI for this)
      const isTeacher = window.confirm("Are you a teacher? Click OK for Yes, Cancel for No.");
  
      // Save user data to Firestore
      await setDoc(userRef, {
        firstName: user.displayName.split(" ")[0],
        lastName: user.displayName.split(" ")[1] || "",
        isTeacher,
        password: "", // No password needed for Google Auth
        courses: {},
      });
  
      console.log("Google Sign-Up successful.");
      if (isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard", { state: { email: user.email } });
      }
    } catch (error) {
      console.error("Google Sign-Up error:", error.message);
      setErrors("Error signing up with Google: " + error.message);
    }
  };

  const handleSignupClick = async () => {
    const { email, password, firstName, lastName, role } = formData;

    if (email.length === 0 || password.length === 0 || firstName.length === 0 || lastName.length === 0 || role.length === 0){
      setErrors("One of the above fields is incomplete");
      return;
    }

    if (password.length < 8) {
      setErrors("Password must be at least 8 characters long");
      return;
    }

    if (!email.includes("@") || (!email.includes(".com") && !email.includes(".ca"))) {
      setErrors("Invalid email");
      return;
    }

    const isTeacher = role === "teacher";
    try {
      // Check if the user already exists in Firestore
      const userRef = doc(db, 'users', email);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        setErrors("A user with that email already exists");
        return;
      }

      // Hash the password before saving
      const hashedPassword = bcrypt.hashSync(password, 10);

      // Store user data in Firestore
      await setDoc(userRef, {
        firstName,
        lastName,
        isTeacher,
        password: hashedPassword, // Store hashed password
        courses: {},
      });
      const result = await createUser(email, password, firstName, lastName, isTeacher, {});
      if (result.success){
        console.log("User created successfully.");
      }
      if (isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard", { state: { email } });
      }
    } catch (error) {
      console.error("Error signing up:", error.message);
      alert("Error signing up: " + error.message);
    }
  };

  const handleSignInClick = async () => {
    const { email, password } = formData;
    if (email.length === 0 && password.length === 0) {
      setErrors("Both fields are empty");
      return;
    }
    if (email.length === 0 && password.length !== 0) {
      setErrors("The email field is empty");
      return;
    }
    if (email.length !== 0 && password.length === 0) {
      setErrors("The password field is empty");
      return;
    }

    try {
      // Retrieve user data from Firestore
      const userRef = doc(db, 'users', email);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        setErrors("User doesn't exist")
        return;
      }

      const userData = userDoc.data();
      const storedPassword = userData.password;

      // Compare the entered password with the stored hashed password
      const isPasswordValid = bcrypt.compareSync(password, storedPassword);

      if (!isPasswordValid) {
        setErrors("Invalid password");
        return;
      }

      console.log("Login successful.");
	  loginUser(email, password)
      if (userData.isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard", { state: { email } });
      }
    } catch (error) {
      console.error("Error signing in:", error.message);
      alert("Error signing in: " + error.message);
    }
  };

  const handleForgotPasswordClick = async () => {
      navigate("/forgot-password");
  };

  return (
    <div className="container">
      <div className="header">
        <div className="entrymessage">{action === "Sign up" ? "Sign up" : "Sign in"}:</div>
      </div>

      <div className="inputs">
        {action === "Sign up" && (
          <>
            <div className="name">
              <input
                type="text"
                placeholder="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
              />
            </div>
            <div className="name">
              <input
                type="text"
                placeholder="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
              />
            </div>
          </>
        )}

        <div className="email">
          <input
            type="email"
            placeholder="E-mail"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
          />
        </div>
        <div className="password">
          <input
            type="password"
            placeholder={action === "Sign up" ? "Password (8+ Characters)" : "Password"}
            name="password"
            value={formData.password}
            onChange={handleInputChange}
          />
        </div>

        {action === "Sign up" && (
          <div className="role">
            <select name="role" value={formData.role} onChange={handleInputChange}>
              <option value="">Select Role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
        )}
      </div>

      <div className="SubmitButtons">
        {action === "Sign up" ? (
          <>
            <div className="errorText">{errors}</div>
            <button className="signup" onClick={handleSignupClick}>Sign Up</button>
          </>
        ) : (
          <>
            <div className="errorText">{errors}</div>
            <button className="signup" onClick={handleSignInClick}>Sign In</button>
          </>
        )}

        <div className="orText">or</div>
        {action === "Sign up" ? (
          <button className="signupGoogle" onClick={handleSignUpClickGoogle}>Sign Up with Google</button>
        ) : (
          <button className="signupGoogle" onClick={handleSignInClickGoogle}>Sign In with Google</button>
        )}

        <div className="backuplogin">
          <div className="questionText">
            {action === "Sign up" ? "Already have an account?" : "Don't have an account yet?"}
          </div>
          <div
            className="loginInstead"
            onClick={() => setAction(action === "Sign up" ? "Sign in" : "Sign up")}
          >
            {action === "Sign up" ? "Log in" : "Join now"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
