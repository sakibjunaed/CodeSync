import logo from './logo.svg';
import './App.css';
import React,{useState} from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import ForgotPassword from './Components/LoginSignup/ForgotPassword';
import Signup from './Components/LoginSignup/Signup';
import DashboardHome from './Components/TeacherDashboard/DashboardHome/DashboardHome'
import CourseDetail from './Components/TeacherDashboard/CourseDetail/CourseDetail';
import AssignmentDetail from './Components/TeacherDashboard/AssignmentDetail/AssignmentDetail'
import CreateAssignment from 'Components/TeacherDashboard/CreateAssignment/CreateAssignment';
import EditAssignment from 'Components/TeacherDashboard/EditAssignment/EditAssignment';
import GroupDetail from 'Components/TeacherDashboard/GroupDetail/GroupDetail';

function App() {
  const [page,setPage] = useState("Sign in");
  const [pwdForm, setPwdForm] = useState(0); 


  const handlePwdFormChange = (value) => {
    setPwdForm(value);
  };

  return (
    <div>
        <Router>
          <Routes>
            <Route path="/"  element={<Signup action={page} onPwdFormChange={handlePwdFormChange}/>} />
            <Route path="/courses" element={<DashboardHome />}/>
            <Route path="/courses/:courseName" element={<CourseDetail />} />
            <Route path="/courses/:courseName/:assignmentName" element={<AssignmentDetail />} />
            <Route path="/courses/:courseName/create-assignment" element={<CreateAssignment />} />
            <Route path="/courses/:courseName/:assignmentName/edit-assignment" element={<EditAssignment />} />
            <Route path="/courses/:courseName/:assignmentName/:group" element={<GroupDetail />} />
          </Routes>
        </Router>
    </div>
  );
}


export default App;