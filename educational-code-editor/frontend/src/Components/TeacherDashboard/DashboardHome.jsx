import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../UserContext';
import { db } from '../../Firebase/firebase';
import { addDoc, doc, setDoc, getDoc, updateDoc, collection } from 'firebase/firestore';

import NavBar from 'Components/NavBar/NavBar';
import './DashboardHome.css';

const DashboardHome = () => {
	const navigate = useNavigate();
	const { userEmail } = useUser();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [newCourseName, setNewCourseName] = useState('');
	const [teacherCourses, setTeacherCourses] = useState([]);

	useEffect(() => {
		const fetchTeacherCourses = async () => {
			if (userEmail) {
				try {
					const teacherRef = doc(db, 'users', userEmail);
					const teacherSnap = await getDoc(teacherRef);

					if (teacherSnap.exists()) {
						setTeacherCourses(teacherSnap.data().courses || []);
					} else {
						console.log('No teacher data found');
					}
				} catch (error) {
					console.error('Error fetching teacher courses:', error);
				}
			}
		};
		fetchTeacherCourses();
  	}, [userEmail]);

	  const handleCreateCourse = async () => {
		if (newCourseName.trim()) {
			try {
				const teacherRef = doc(db, 'users', userEmail);
				const teacherSnap = await getDoc(teacherRef);
		
				if (teacherSnap.exists()) {
					const currentCourses = teacherSnap.data().courses || [];
					const updatedCourses = [...currentCourses, newCourseName];
			
					await updateDoc(teacherRef, { courses: updatedCourses });
			
					const courseRef = doc(db, 'courses', newCourseName);
					await setDoc(courseRef, {});
			
					// Only the "teachers" subcollection is created as there is a document added to it
					// Firestore does not create empty subcollections. The other documents will be created when the teacher adds students, assignments, etc.
					const subcollections = ['assignments', 'groups', 'students', 'teachers', 'sessions'];
					for (const subcollection of subcollections) {
						const subcollectionRef = collection(courseRef, subcollection);
			
						if (subcollection === 'teachers') {
							const teacherDocRef = doc(subcollectionRef, userEmail);
							await setDoc(teacherDocRef, {});
						}
					}
			
					setTeacherCourses(updatedCourses);
					setNewCourseName('');
					setIsModalOpen(false);
				} else {
					console.error("User document not found.");
				}
			} catch (error) {
				console.error("Error updating courses:", error);
			}
		}
	};
	  

	const handleCourseClick = (courseName) => {
		navigate(`/teacher/${courseName}`);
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
					{teacherCourses && teacherCourses.length > 0 ? (
						teacherCourses.map((course, index) => (
						<div
							key={index}
							className="course-card"
							onClick={() => handleCourseClick(course)}
						>
							{course}
						</div>
						))
					) : (
						<div>
						</div>
					)}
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
