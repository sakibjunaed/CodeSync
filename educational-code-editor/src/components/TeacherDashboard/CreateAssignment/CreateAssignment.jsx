// src/pages/CreateAssignment/CreateAssignment.jsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import NavBar from 'Components/NavBar/NavBar';

import './CreateAssignment.css';

const CreateAssignment = () => {
  const navigate = useNavigate();

  const { courseName } = useParams();
  const [assignmentName, setAssignmentName] = useState('');
  const [numberOfStudents, setNumberOfStudents] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateAssignment = () => {
    // To-Do - handle storing assignment info in database and making it appear in the assignment table

    navigate(`/courses/${courseName}`); 
  };

  return (
    <div>
        <NavBar />
        <div className="create-assignment">
            <header className="assignment-header">
                <div className="assignment-info">
                    <h1>CSC384</h1>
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

				<div className="form-group">
					<label>Start Date</label>
					<input
						type="date"
						value={startDate}
						onChange={(e) => setStartDate(e.target.value)}
						required
					/>
				</div>

				<div className="form-group">
					<label>End Date</label>
					<input
						type="date"
						value={endDate}
						onChange={(e) => setEndDate(e.target.value)}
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
