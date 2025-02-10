import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { db } from '../../Firebase/firebase'; 
import { doc, collection, setDoc } from 'firebase/firestore';

import NavBar from 'Components/NavBar/NavBar';

import './CreateAssignment.css';

const CreateAssignment = () => {
    const navigate = useNavigate();

    const { courseName } = useParams();
    const [assignmentName, setAssignmentName] = useState('');
    const [numberOfStudents, setNumberOfStudents] = useState(0);
    const [startDateTime, setStartDateTime] = useState(''); 
    const [endDateTime, setEndDateTime] = useState('');     
    const [description, setDescription] = useState('');

    const handleCreateAssignment = async () => {
        try {
            if (!assignmentName || !startDateTime || !endDateTime || !description || numberOfStudents <= 0) {
                alert('Please fill in all fields.');
                return;
            }

            // Reference to the course document
            const courseRef = doc(db, 'courses', courseName);
            
            // Reference to the assignments subcollection
            const assignmentsRef = collection(courseRef, 'assignments');

            // Add the new assignment document
            const newAssignmentRef = doc(assignmentsRef, assignmentName); // Use assignmentName as the document ID
            await setDoc(newAssignmentRef, {
                assignmentName,
                numberOfStudents: parseInt(numberOfStudents, 10),
                startDate: startDateTime, 
                endDate: endDateTime,     
                description,
            });

            navigate(`/teacher/${courseName}`); // Redirect back to the course detail page
        } catch (error) {
            console.error('Error creating assignment:', error.message);
            alert('Error creating assignment: ' + error.message);
        }
    };

    return (
        <div>
            <NavBar />
            <div className="create-assignment">
                <header className="assignment-header">
                    <div className="assignment-info">
                        <h1>{courseName}</h1>
                        <h2>Create Assignment</h2>
                    </div>
                </header>
                
                <form className="assignment-form">
                    <div className="form-group">
                        <label>Assignment Name</label>
                        <input
                            type="text"
                            name="name"
                            value={assignmentName}
                            onChange={(e) => setAssignmentName(e.target.value)}
                            placeholder="Name"
                        />
                    </div>

                    <div className="form-group">
                        <label>Number of Students</label>
                        <input
                            type="number"
                            name="numberOfStudents"
                            value={numberOfStudents}
                            onChange={(e) => setNumberOfStudents(e.target.value)}
                            placeholder="0"
                        />
                    </div>

                    {/* Single input for start date and time */}
                    <div className="form-group">
                        <label>Start Date and Time</label>
                        <input
                            type="datetime-local"
                            value={startDateTime}
                            onChange={(e) => setStartDateTime(e.target.value)}
                            required
                        />
                    </div>

                    {/* Single input for end date and time */}
                    <div className="form-group">
                        <label>End Date and Time</label>
                        <input
                            type="datetime-local"
                            value={endDateTime}
                            onChange={(e) => setEndDateTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Assignment Description</label>
                        <textarea
                            name="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Description"
                        />
                    </div>

                    <button type="button" className="create-btn" onClick={handleCreateAssignment}>
                        Create
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateAssignment;
