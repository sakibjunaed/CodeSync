import React from 'react';
import './Signup.css'

const ForgotPassword = () => {
    return (
        <div className="container">
            <div className="header">
                <div className="entrymessage">
                    Retrieve Password 
                </div>
            </div>
            <div className="inputs">
                <div className="email">
                    <input type='email' placeholder='E-mail'/>
                </div>
            </div>
            <div className='SubmitButtons'>
                <button className='signup'>Send to E-mail</button>
            </div>
        </div>
    );
};


export default ForgotPassword;