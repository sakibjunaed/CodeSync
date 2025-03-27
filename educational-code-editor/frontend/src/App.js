import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React from 'react';

import './App.css';

import { UserProvider } from './UserContext';

// Login/Signup
import ForgotPassword from './Components/LoginSignup/ForgotPassword';
import Signup from './Components/LoginSignup/Signup';

// Student Dashboard
import Courses from './Components/StudentDashboard/Courses';
import Lessons from './Components/StudentDashboard/Lessons';
import Assignments from './Components/StudentDashboard/Assignments';
import AssignmentDetails from './Components/StudentDashboard/AssignmentDetails';

// Teacher Dashboard
import DashboardHome from './Components/TeacherDashboard/DashboardHome'
import CourseDetail from './Components/TeacherDashboard/CourseDetail';
import AssignmentDetail from './Components/TeacherDashboard/AssignmentDetail'
import CreateAssignment from 'Components/TeacherDashboard/CreateAssignment';
import EditAssignment from 'Components/TeacherDashboard/EditAssignment';
import GroupDetail from 'Components/TeacherDashboard/GroupDetail';

// Editor
import EditorPage from './Components/CodeEditor/EditorPage'

function App() {
	return (
		<div>
			<UserProvider>
				<Router>
					<Routes>
						{/* Routes for signup/signin and forgot password */}
						<Route path="/" element={<Navigate to="/signup" replace />} />
						<Route path="/signup" element={<Signup />} />
						<Route path="/forgot-password" element={<ForgotPassword />} />

						{/* Teacher dashboard routes */}
						<Route path="/teacher/dashboard" element={<DashboardHome />} />
						<Route path="/teacher/:courseName" element={<CourseDetail />} />
						<Route path="/teacher/:courseName/:assignmentName" element={<AssignmentDetail />} />
						<Route path="/teacher/:courseName/create-assignment" element={<CreateAssignment />} />
						<Route path="/teacher/:courseName/:assignmentName/edit-assignment" element={<EditAssignment />} />
						<Route path="/teacher/:courseName/:assignmentName/:group" element={<GroupDetail />} />

						{/* Student dashboard routes */}
						<Route path="/student/dashboard" element={<Courses />} />
						<Route path="/student/:courseName/lessons" element={<Lessons />} />
						<Route path="/student/:courseName/assignments" element={<Assignments />} />
						<Route path="/student/:courseName/:assignmentDetail" element={<AssignmentDetails />} />

						{/* Editor routes */}
						<Route path="/editor" element={<EditorPage />} />
						<Route path="/editor/:sessionID" element={<EditorPage />} />

						{/* Fallback to redirect to SignUp if any unmatched route */}
						<Route path="*" element={<Navigate to="/signup" replace />} />
					</Routes>
				</Router>
			</UserProvider>
		</div>
	); 
}


export default App;