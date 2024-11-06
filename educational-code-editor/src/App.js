import logo from './logo.svg';
import './App.css';
import Signup from './Components/LoginSignup/Signup';
import React,{useState} from 'react';
import ForgotPassword from './Components/LoginSignup/ForgotPassword';

function App() {
  const [page,setPage] = useState("Sign up");
  const [pwdForm, setPwdForm] = useState(0); 

  const handlePwdFormChange = (value) => {
    setPwdForm(value);
  };

  return (
    <div>
        <button onClick={() => setPage("Sign in")}>Sign in</button>
        <button onClick={() => setPage("Sign up")}>Sign up</button>
        
        {pwdForm === 1? 
          <ForgotPassword />
          :
          <Signup action={page} onPwdFormChange={handlePwdFormChange}/>
        }
    </div>
  );
}

export default App;
