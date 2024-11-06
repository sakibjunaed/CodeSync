import React, {useState,useEffect} from 'react';
import './Signup.css'
import { BiSolidHide } from "react-icons/bi";
import { FaGoogle } from "react-icons/fa";


const Signup = (props) => {
    const [action,setAction] = useState("Sign up");
    useEffect(() => {
        setAction(props.action);
    }, [props.action]);

    return (
        <div className="container">
            <div className="header">
                <div className="entrymessage">
                    {action === "Sign up"? "Sign up" : "Sign in"}
                </div>
                <div className="underline"></div>
            </div>
            <div className="inputs">
                {action === "Sign up"?
                <div className="name">
                    <input type='text' placeholder='Full Name'/>
                </div>:<div></div>}
                <div className="email">
                    <input type='email' placeholder='E-mail'/>
                </div>
                <div className="password">{action === "Sign up"?
                    <input type='password' placeholder='Password (8+ Characters)'/>:
                    <input type='password' placeholder='Password '/>}
                </div>
            </div>
            <div className="forgotPassword">
                Forgot Password?
            </div>
            <div className='SubmitButtons'>
                {action === "Sign up"? <button className='signup'>Sign Up</button>:
                <button className='signup'>Sign In</button>}
                <div className='orText'> or </div>
                {action === "Sign up"? <button className='signupGoogle'>Sign Up with Google</button>:
                <button className='signupGoogle'>Sign In with Google</button>}
                <div className='backuplogin'>{action === "Sign up"?
                    <div className='questionText'> Already have an account?</div>:
                    <div className='questionText'> Don't have an account yet?</div>}
                    {action === "Sign up"? <div className='loginInstead'> Log in</div>:
                    <div className='loginInstead'> Join now</div>}
                </div>
            </div>
        </div>
    );
};

// icons to use later 
{/* <BiSolidHide /> */}
{/* <FaGoogle /> */}


export default Signup;