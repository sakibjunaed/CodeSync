import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import NavBar from 'components/NavBar/NavBar';

import './AssignmentDetail.css';

const AssignmentDetail = () => {
    const navigate = useNavigate();
    const {courseName, assignmentName} = useParams();

    const groups = [
        { groupNumber: 1, student1: 'smithjohn@gmail.com', student2: 'test3@gmail.com', submission: 'Submitted' },
        { groupNumber: 2, student1: 'test1@gmail.com', student2: 'test4@gmail.com', submission: 'Pending' },
        { groupNumber: 3, student1: 'test2@gmail.com', student2: 'test5@gmail.com', submission: 'Submitted' },
    ];
    // Dummy handlers for edit and delete buttons
    const handleEditAssignment = () => {
        console.log("Edit assignment clicked");
        navigate(`/courses/${courseName}/${assignmentName.replace(/\s+/g, '-')}/edit-assignment`);
    };

    const handleDeleteAssignment = () => {
        console.log("Delete assignment clicked");
    };

	const goToGroup = (groupNumber) => {
		const group = `group${groupNumber}`;
		navigate(`/courses/${courseName}/${assignmentName.replace(/\s+/g, '-')}/${group}`);
	  };

return (
    <div>
        <NavBar/>
        <div className="assignment-detail">
            {/* Header with Assignment Info */}
            <header className="assignment-header">
                <div className="assignment-info">
                    <h1>CSC384</h1>
                    <h2>Assignment 1</h2>
                </div>
                <button className="edit-assignment-btn" onClick={handleEditAssignment}>
                Edit Assignment
                </button>
            </header>

            {/* Date Inputs Section */}
            <div className="date-inputs">
                <div className="date-field">
                <label>Start Date</label>
                <input type="text" placeholder="Year" />
                <input type="text" placeholder="Month" />
                <input type="text" placeholder="Day" />
                </div>
                <div className="date-field">
                <label>End Date</label>
                <input type="text" placeholder="Year" />
                <input type="text" placeholder="Month" />
                <input type="text" placeholder="Day" />
                </div>
            </div>

            {/* Assignment Description Section */}
            <div className="assignment-description">
                <label>Assignment Description</label>
                <textarea placeholder="Description here..."></textarea>
            </div>

            {/* Groups Table */}
            <div className="table-section">
                <div className="table-header">
                    <h2>Groups</h2>
                </div>
                <table className="table">
                    <thead>
                    <tr>
                        <th>Group Number</th>
                        <th>Student 1</th>
                        <th>Student 2</th>
                        <th>Submission</th>
                    </tr>
                    </thead>
                    <tbody>
                    {groups.map((group, index) => (
                        <tr key={index}>
                        <td onClick={() => goToGroup(group.groupNumber)} style={{ cursor: 'pointer' }}>{group.groupNumber}</td>
                        <td>{group.student1}</td>
                        <td>{group.student2}</td>
                        <td>{group.submission}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Delete Button */}
            <button className="delete-assignment-btn" onClick={handleDeleteAssignment}>
                Delete Assignment
            </button>
        </div>
    </div>
    );
};

export default AssignmentDetail;
