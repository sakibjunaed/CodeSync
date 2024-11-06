import logo from './logo.svg';
import './App.css';
import Signup from './Components/LoginSignup/Signup';
import React,{useState} from 'react';

function App() {
  const [page,setPage] = useState("Sign up");

  return (
    <div>
        <button onClick={() => setPage("Sign in")}>Sign in</button>
        <button onClick={() => setPage("Sign up")}>Sign up</button>
        <Signup action={page}/>
    </div>
  );
}

export default App;
