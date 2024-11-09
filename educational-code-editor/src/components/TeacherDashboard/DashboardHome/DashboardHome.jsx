import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import NavBar from 'components/NavBar/NavBar';

import './DashboardHome.css';

const DashboardHome = () => {
	const navigate = useNavigate();

	const [courses, setCourses] = useState(['ECE496', 'APS360', 'CSC384']);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [newCourseName, setNewCourseName] = useState('');

	const handleCreateCourse = () => {
		if (newCourseName.trim()) {
			setCourses([...courses, newCourseName]);
			setNewCourseName('');
			setIsModalOpen(false);
		}
	};

	const handleCourseClick = (courseName) => {
		navigate(`/courses/${courseName}`);
	};

	return (
		<div>
			<NavBar />
			<div className="courses-layout">
				<header className="courses-header">
				<h1>Courses</h1>
				<button className="create-course-btn" onClick={() => setIsModalOpen(true)}>
					Create Course
				</button>
				</header>
				
				<div className="courses-grid">
					{courses.map((course, index) => (
						<div 
							key={index} 
							className="course-card"
							onClick={() => handleCourseClick(course)}
						>
							{course}
						</div>
					))}
				</div>

				{isModalOpen && (
				<div className="modal-overlay">
					<div className="modal-content">
					<h2>Create Course</h2>
					<label htmlFor="course-name">Course Name</label>
					<input
						id="course-name"
						type="text"
						value={newCourseName}
						onChange={(e) => setNewCourseName(e.target.value)}
						className="course-input"
					/>
					<button className="create-btn" onClick={handleCreateCourse}>
						Create
					</button>
					<button className="close-btn" onClick={() => setIsModalOpen(false)}>
						Close
					</button>
					</div>
				</div>
				)}
			</div>
		</div>
	);
};

export default DashboardHome;
