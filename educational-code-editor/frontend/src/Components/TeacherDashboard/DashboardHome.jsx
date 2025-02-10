import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, collection } from 'firebase/firestore';
import {  db, auth } from '../../Firebase/firebase';

import NavBar from 'Components/NavBar/NavBar';
import './DashboardHome.css';

const DashboardHome = () => {
	const navigate = useNavigate();
	const [userEmail, setUserEmail] = useState('');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [newCourseName, setNewCourseName] = useState('');
	const [teacherCourses, setTeacherCourses] = useState([]);

	useEffect(() => {
		// Monitor authentication state
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			if (user) {
				setUserEmail(user.email); // Set the user's email
			} else {
				setUserEmail(null); // Clear user email if not authenticated
				navigate('/login'); // Redirect to login
			}
			console.log(userEmail)
		});
	
		// Cleanup function
		return () => {
			setUserEmail(null); // Reset userEmail to null on unmount
			unsubscribe(); // Unsubscribe from onAuthStateChanged
		};
	}, [navigate]);
	
	

	// Fetch teacher courses from Firestore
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
					// Default to an empty array if courses do not exist
					const currentCourses = teacherSnap.data().courses || [];
					
					// Add the new course
					const updatedCourses = Array.isArray(currentCourses)
						? [...currentCourses, newCourseName]
						: [newCourseName]; // Fallback if currentCourses is not an array
	
					// Update the Firestore document
					await updateDoc(teacherRef, { courses: updatedCourses });
	
					// Create the new course document in the 'courses' collection
					const courseRef = doc(db, 'courses', newCourseName);
					await setDoc(courseRef, {});
	
					// Add subcollections for the new course
					const subcollections = ['assignments', 'groups', 'students', 'teachers', 'sessions'];
					for (const subcollection of subcollections) {
						const subcollectionRef = collection(courseRef, subcollection);
	
						if (subcollection === 'teachers') {
							const teacherDocRef = doc(subcollectionRef, userEmail);
							await setDoc(teacherDocRef, {});
						}
					}
	
					// Update local state
					setTeacherCourses(updatedCourses);
					setNewCourseName('');
					setIsModalOpen(false);
				} else {
					console.error('User document not found.');
				}
			} catch (error) {
				console.error('Error updating courses:', error);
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
							<div key={index} className="course-card" onClick={() => handleCourseClick(course)}>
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
