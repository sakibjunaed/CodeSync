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

    useEffect(() => {
        setAction(props.action);
    }, [props.action]);
    
    const handleForgotPasswordClick = () => {
        // setpwdForm(1);
        // props.onPwdFormChange(1); // Pass back the pwdForm state to App.js
        navigate("/forgot-password")
    };

    const [backendData,setBackendData] = useState([{}])

    useEffect(() => {
        fetch('/allusers').then(
            response => response.json()
        ).then(
            data => {setBackendData(data)}
        )
    },[])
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
                            <input type='text' placeholder='First Name'/>
                        </div>
                        <div className="name">
                            <input type='text' placeholder='Last Name'/>
                        </div>
                    </>
                :
                    <div></div>
                }
                <div className="email">
                    <input type='email' placeholder='E-mail'/>
                </div>
                <div className="password">
                    {action === "Sign up"?
                        <input type='password' placeholder='Password (8+ Characters)'/>
                        :
                        <input type='password' placeholder='Password '/>
                    }
                </div>
                {action === "Sign up"?
                    <div className="role">
                        <select>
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
                    <button className='signup'>Sign Up</button>
                    :
                    <button className='signup'>Sign In</button>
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

// icons to use later 
{/* <BiSolidHide /> */}
{/* <FaGoogle /> */}


export default Signup;