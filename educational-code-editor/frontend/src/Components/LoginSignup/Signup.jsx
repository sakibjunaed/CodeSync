import React, {useState,useEffect} from 'react';
import { useNaviage, useNavigate } from 'react-router-dom'
import './Signup.css'
import { BiSolidHide } from "react-icons/bi";
import { FaGoogle } from "react-icons/fa";
import forgotPassword from './ForgotPassword';

const Signup = (props) => {
    const [action,setAction] = useState("Sign in");
    const [pwdForm,setpwdForm] = useState(0)
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: ''
    });
    useEffect(() => {
        setAction(props.action);
    }, [props.action]);
    
    const handleForgotPasswordClick = () => {
        // setpwdForm(1);
        // props.onPwdFormChange(1); // Pass back the pwdForm state to App.js
        navigate("/forgot-password")
    };
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };
    const [backendData,setBackendData] = useState([{}])

    const handleSignupClick = async () => {
        const isTeacher = formData.role === "teacher";
        const dataToSend = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            password: formData.password,
            isTeacher,
            courses: {}
        };
        try {
            const response = await fetch('/createUser', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            });
    
            if (response.ok) {
                const result = await response.json();
                console.log("User created successfully:", result);
                if (dataToSend.isTeacher) {
                    navigate("/teacher/dashboard");
                } else {
                    navigate("/student/dashboard");
                }
            } else {
                console.error("Error creating user:", response.statusText);
            }
        }catch (error) {
            console.error("Error creating user:", error);
        }
    };

    const handleSignInClick = async () => {
        const dataToSend = {
            email: formData.email,
            password: formData.password,
        };
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            });
    
            if (response.ok) {
                const result = await response.json();
                console.log("Login successful:", result);
                if (result.user.isTeacher) {
                    navigate("/teacher/dashboard");
                } else {
                    navigate("/student/dashboard");
                }
            } else {
                const error = await response.json();
                console.error("Login error:", error.error);
            }
        } catch (error) {
            console.error("Network error during login:", error);
            alert("Network error. Please try again.");
        }
    }
    return ( 
        <div className="container">
            <div className="header">
                <div className="entrymessage">
                    {action === "Sign up"? "Sign up" : "Sign in"}:
                </div>
            </div>
            <div className="inputs">
                {action === "Sign up"?
                    <>
                        <div className="name">
                            <input 
                                type='text' 
                                placeholder='First Name'
                                name = "firstName"
                                value= {formData.firstName}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="name">
                            <input 
                                type='text' 
                                placeholder='Last Name'
                                name='lastName'
                                value={formData.lastName}
                                onChange={handleInputChange}
                            />
                        </div>
                    </>
                :
                    <div></div>
                }
                <div className="email">
                    <input 
                        type='email' 
                        placeholder='E-mail'
                        name='email'
                        value={formData.email}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="password">
                    <input 
                        type='password' 
                        placeholder={action === "Sign up" ? "Password (8+ Characters)" : "Password"}
                        name='password'
                        value={formData.password}
                        onChange={handleInputChange}
                    />
                </div>
                {action === "Sign up"?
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
                    :
                    <>
                    </>
                }
            </div>
            {action==="Sign up"? 
                <div></div>
                :
                <div className="forgotPassword" onClick={handleForgotPasswordClick}> 
                    Forgot Password?
                </div>
            }
            <div className='SubmitButtons'>
                {action === "Sign up"? 
                    <button className='signup' onClick={handleSignupClick}>Sign Up</button>
                    :
                    <button className='signup' onClick={handleSignInClick}>Sign In</button>
                }
                <div className='orText'> or </div>
                {action === "Sign up"? 
                    <button className='signupGoogle'>Sign Up with Google</button>
                    :
                    <button className='signupGoogle'>Sign In with Google</button>
                }
                <div className='backuplogin'>
                    {action === "Sign up"?
                        <div className='questionText'> Already have an account?</div>
                        :
                        <div className='questionText'> Don't have an account yet?</div>
                    }
                    {action === "Sign up"? 
                        <div className='loginInstead' onClick={() => setAction("Sign in")}> Log in</div>
                        :
                        <div className='loginInstead' onClick={() => setAction("Sign up")}> Join now</div>
                    }
                </div>
            </div>
        </div>
    );
};



export default Signup;