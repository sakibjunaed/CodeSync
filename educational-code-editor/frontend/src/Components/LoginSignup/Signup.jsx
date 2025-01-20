import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Signup.css';
import bcrypt from 'bcryptjs';  // Import bcrypt for password hashing
import { db } from '../../Firebase/firebase'; // Firebase Firestore initialization
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useUser } from '../../UserContext';  // Import the hook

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
      const result = await createUser(email, hashedPassword, firstName, lastName, isTeacher, {});
      if (result.success){
        console.log("User created successfully.");
      }
      if (isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard");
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
    if (email.length === 0 && password.length != 0) {
      setErrors("The email field is empty");
      return;
    }
    if (email.length != 0 && password.length === 0) {
      setErrors("The password field is empty");
      return;
    }

    try {
      // Retrieve user data from Firestore
      const userRef = doc(db, 'users', email);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        setErrors("User doesn't exist");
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
      if (userData.isTeacher) {
        navigate("/teacher/dashboard");
      } else {
        navigate("/student/dashboard");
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
        <div className="entrymessage">
          {action === "Sign up" ? "Sign up" : "Sign in"}:
        </div>            </div>
            <div className="inputs">
                {action === "Sign up" ? (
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
                ) : (
                <div></div>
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
                {action === "Sign up" ? (
                <div className="role">
                    <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    >
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    </select>
                </div>
                ) : (
                <></>
                )}
            </div>
            <div className="SubmitButtons">
                {action === "Sign up" ? (
                <button className="signup" onClick={handleSignupClick}>Sign Up</button>
                ) : (
                <button className="signup" onClick={handleSignInClick}>Sign In</button>
                )}
                <div className="orText"> or </div>
                {action === "Sign up" ? (
                <button className="signupGoogle">Sign Up with Google</button>
                ) : (
                <button className="signupGoogle">Sign In with Google</button>
                )}
                <div className="backuplogin">
                {action === "Sign up" ? (
                    <div className="questionText"> Already have an account?</div>
                ) : (
                    <div className="questionText"> Don't have an account yet?</div>
                )}
                {action === "Sign up" ? (
                    <div className="loginInstead" onClick={() => setAction("Sign in")}> Log in</div>
                ) : (
                    <div className="loginInstead" onClick={() => setAction("Sign up")}> Join now</div>
                )}
                </div>
            </div>
          </>
        ) : (
          <div></div>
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
        {action === "Sign up" ? (
          <div className="role">
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
            >
              <option value="">Select Role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
        ) : (
          <></>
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
        <div className="orText"> or </div>
        {action === "Sign up" ? (
          <button className="signupGoogle">Sign Up with Google</button>
        ) : (
          <button className="signupGoogle">Sign In with Google</button>
        )}
        <div className="backuplogin">
          {action === "Sign up" ? (
            <div className="questionText"> Already have an account?</div>
          ) : (
            <div className="questionText"> Don't have an account yet?</div>
          )}
          {action === "Sign up" ? (
            <div className="loginInstead" onClick={() => setAction("Sign in")}> Log in</div>
          ) : (
            <div className="loginInstead" onClick={() => setAction("Sign up")}> Join now</div>
          )}
        </div>
    );
};

export default Signup;
