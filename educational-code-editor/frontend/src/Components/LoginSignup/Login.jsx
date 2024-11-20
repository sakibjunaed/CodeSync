import React from 'react';
import './Login.css'
import { BiSolidHide } from "react-icons/bi";
import { FaGoogle } from "react-icons/fa";


const LoginSignup = () => {
    return (
        <div className="container">
            <div className="header">
                <div className="entrymessage">
                    Sign up
                </div>
                <div className="underline"></div>
            </div>
            <div className="inputs">
                <div className="name">
                    <input type='text' placeholder='Full Name'/>
                </div>
                <div className="email">
                    <input type='email' placeholder='E-mail'/>
                </div>
                <div className="password">
                    <input type='password' placeholder='Password (8+ Characters)'/>
                </div>
            </div>
            <div className="forgotPassword">
                Forgot Password?
            </div>
            <div className='SubmitButtons'>
                <button className='signup'>Sign Up</button>
                <div className='orText'> or </div>
                <button className='signupGoogle'>Sign Up with Google</button>
                <div className='backuplogin'>
                    <div className='questionText'> Already have an account?</div>
                    <div className='loginInstead'> Log in</div>
                </div>
            </div>
        </div>
    );
};

// icons to use later 
{/* <BiSolidHide /> */}
{/* <FaGoogle /> */}


export default LoginSignup;