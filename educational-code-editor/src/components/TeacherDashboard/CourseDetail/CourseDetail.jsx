import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

import NavBar from 'components/NavBar/NavBar';

import './CourseDetail.css';

const CourseDetail = () => {
	const { courseName } = useParams();
	const navigate = useNavigate();

	// State for dropdowns and modals
	const [isSessionOpen, setIsSessionOpen] = useState(false);
	const [isJoinProjectOpen, setIsJoinProjectOpen] = useState(false);
	const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

	// Form state
	const [sessionData, setSessionData] = useState({ name: '', startDate: '', endDate: '' });
	const [projectData, setProjectData] = useState({ assignment: '', group: '' });
	const [newStudentEmail, setNewStudentEmail] = useState('');

	// Dummy data for tables - replace with database tables
	const assignments = [
		{ name: 'Assignment 1', startDate: '2023-10-01', endDate: '2023-10-15', status: 'Open' },
		{ name: 'Assignment 2', startDate: '2023-10-20', endDate: '2023-11-05', status: 'Closed' },
	];
	const students = [
		{ firstName: 'John', lastName: 'Smith', email: 'johnsmith@example.com' },
		{ firstName: 'Jane', lastName: 'Doe', email: 'janedoe@example.com' },
	];
	const sessions = [
		{ name: 'Session 1', startDate: '2023-09-01', endDate: '2023-12-15' },
	];

	// Event handlers
	const handleSessionToggle = () => setIsSessionOpen((prev) => !prev);
	const handleJoinProjectToggle = () => setIsJoinProjectOpen((prev) => !prev);
	const handleAddStudentToggle = () => setIsAddStudentModalOpen((prev) => !prev);
	const goToAssignment = (assignmentName) => {
		console.log(assignmentName)
		navigate(`/courses/${courseName}/${assignmentName.replace(/\s+/g, '-')}`);
	  };
	const goToCreateAssignment = () => {
		navigate(`/courses/${courseName}/create-assignment`);
	};

	return (
		<div>
			<NavBar />
			<div className="course-detail-page">
			<h1>{courseName}</h1>

			<div className="dropdown-section">
				{/* Session Dropdown */}
				<div className="session-dropdown">
					<button onClick={handleSessionToggle} className="dropdown-header">
					Session
					{isSessionOpen ? <FaChevronUp className="dropdown-icon" /> : <FaChevronDown className="dropdown-icon" />}
					</button>
					{isSessionOpen && (
					<div className="dropdown-content">
						<label>
						Name
						<input
							type="text"
							value={sessionData.name}
							onChange={(e) => setSessionData({ ...sessionData, name: e.target.value })}
							placeholder="Session Name"
						/>
						</label>
						<label>
						Start Date
						<input
							type="date"
							value={sessionData.startDate}
							onChange={(e) => setSessionData({ ...sessionData, startDate: e.target.value })}
						/>
						</label>
						<label>
						End Date
						<input
							type="date"
							value={sessionData.endDate}
							onChange={(e) => setSessionData({ ...sessionData, endDate: e.target.value })}
						/>
						</label>
						<button className="create-session-btn">Create</button>
					</div>
					)}
				</div>

				{/* Join a Project Dropdown */}
				<div className="project-dropdown">
					<button onClick={handleJoinProjectToggle} className="dropdown-header">
					Join a Project
					{isJoinProjectOpen ? <FaChevronUp className="dropdown-icon" /> : <FaChevronDown className="dropdown-icon" />}
					</button>
					{isJoinProjectOpen && (
					<div className="dropdown-content">
						<label>
						Assignment
						<select
							value={projectData.assignment}
							onChange={(e) => setProjectData({ ...projectData, assignment: e.target.value })}
						>
							<option value="">Select Assignment</option>
							<option value="Assignment 1">Assignment 1</option>
							<option value="Assignment 2">Assignment 2</option>
						</select>
						</label>
						<label>
						Group
						<select
							value={projectData.group}
							onChange={(e) => setProjectData({ ...projectData, group: e.target.value })}
						>
							<option value="">Select Group</option>
							<option value="Group A">Group A</option>
							<option value="Group B">Group B</option>
						</select>
						</label>
						<button className="join-project-btn">Join</button>
					</div>
					)}
				</div>
				</div>

			{/* Assignments Table */}
			<div className="table-section">
				<div className="table-header">
					<h2>Assignments</h2>
					<button className="add-assignment-btn" onClick={goToCreateAssignment}>Create Assignment</button>
				</div>
				<table className="table">
				<thead>
					<tr>
					<th>Assignment</th>
					<th>Start Date</th>
					<th>End Date</th>
					<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{assignments.map((assignment, index) => (
					<tr key={index}>
						<td onClick={() => goToAssignment(assignment.name)} style={{ cursor: 'pointer' }}>{assignment.name}</td>
						<td>{assignment.startDate}</td>
						<td>{assignment.endDate}</td>
						<td>{assignment.status}</td>
					</tr>
					))}
				</tbody>
				</table>
			</div>

			{/* Students Table */}
			<div className="table-section">
				<div className="table-header">
					<h2>Students</h2>
					<button onClick={handleAddStudentToggle} className="add-student-btn">Add Student</button>
				</div>
				<table className="table">
				<thead>
					<tr>
					<th>First Name</th>
					<th>Last Name</th>
					<th>Email</th>
					</tr>
				</thead>
				<tbody>
					{students.map((student, index) => (
					<tr key={index}>
						<td>{student.firstName}</td>
						<td>{student.lastName}</td>
						<td>{student.email}</td>
					</tr>
					))}
				</tbody>
				</table>
			</div>

			{/* Sessions Table */}
			<div className="table-section">
				<h2>Sessions</h2>
				<table className="table">
				<thead>
					<tr>
					<th>Name</th>
					<th>Start Date</th>
					<th>End Date</th>
					</tr>
				</thead>
				<tbody>
					{sessions.map((session, index) => (
					<tr key={index}>
						<td>{session.name}</td>
						<td>{session.startDate}</td>
						<td>{session.endDate}</td>
					</tr>
					))}
				</tbody>
				</table>
			</div>

			{/* Add Student Modal */}
			{isAddStudentModalOpen && (
			<div className="modal-overlay">
				<div className="modal-content">
					<h3>Add Student</h3>
					<label>
					Student Email
					<input
						type="email"
						value={newStudentEmail}
						onChange={(e) => setNewStudentEmail(e.target.value)}
						placeholder="Enter student email"
						className="course-input"
					/>
					</label>
					<button className="modal-btn">Add</button>
					<button onClick={handleAddStudentToggle} className="modal-btn">Close</button>
				</div>
			</div>
			)}
			</div>
		</div>
	);
};

export default CourseDetail;
