// src/pages/EditAssignment/EditAssignment.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import NavBar from 'Components/NavBar/NavBar';

import './EditAssignment.css';

const EditAssignment = () => {
  const navigate = useNavigate();
  const { courseName, assignmentId } = useParams();

  // Dummy state for pre-filled assignment data; in a real app, fetch this data from an API
  const [assignmentName, setAssignmentName] = useState('Sample Assignment');
  const [numberOfStudents, setNumberOfStudents] = useState(25);
  const [startDate, setStartDate] = useState('2023-10-01');
  const [endDate, setEndDate] = useState('2023-11-01');
  const [description, setDescription] = useState('This is a sample assignment description.');

  const handleUpdateAssignment = () => {
    // To-Do: handle updating assignment info in the database
    navigate(`/courses/${courseName}`); 
  };

  return (
    <div>
      <NavBar />
      <div className="edit-assignment">
        <header className="assignment-header">
          <div className="assignment-info">
            <h1>{courseName}</h1>
            <h2>Edit Assignment</h2>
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

          <button type="button" className="update-btn" onClick={handleUpdateAssignment}>
            Update
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditAssignment;
