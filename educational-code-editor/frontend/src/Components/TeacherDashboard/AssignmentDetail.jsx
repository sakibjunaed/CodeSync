import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../Firebase/firebase';
import { doc, getDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';

import NavBar from 'Components/NavBar/NavBar';

import './AssignmentDetail.css';

const AssignmentDetail = () => {
    const navigate = useNavigate();
    const { courseName, assignmentName } = useParams();

    const [assignmentData, setAssignmentData] = useState(null);
    const [groups, setGroups] = useState([]);

    // Fetch assignment data from Firestore
    useEffect(() => {
        const fetchAssignmentData = async () => {
            try {
                const assignmentRef = doc(db, 'courses', courseName, 'assignments', assignmentName.replace(/-/g, ' '));
                const docSnap = await getDoc(assignmentRef);

                if (docSnap.exists()) {
                    setAssignmentData(docSnap.data());
                } else {
                    console.error('No such document!');
                }
            } catch (error) {
                console.error("Error fetching assignment data:", error);
            }
        };

        fetchAssignmentData();
    }, [courseName, assignmentName]);

    // Fetch groups data from Firestore
    useEffect(() => {
        const fetchGroupsData = async () => {
            try {
                const groupsRef = collection(db, 'courses', courseName, 'groups');
                const querySnapshot = await getDocs(groupsRef);
                const groupList = [];
                
                querySnapshot.forEach((doc) => {
                    const groupData = doc.data();
                    const members = groupData.members || [];
                    
                    groupList.push({
                        groupNumber: doc.id,
                        students: members.map(member => member.email)
                    });
                });
                
                setGroups(groupList);
            } catch (error) {
                console.error("Error fetching groups data:", error);
            }
        };

        fetchGroupsData();
    }, [courseName]);

    const handleEditAssignment = () => {
        navigate(`/teacher/${courseName}/${assignmentName.replace(/\s+/g, '-')}/edit-assignment`);
    };

    // Delete Assignment from Firestore
    const handleDeleteAssignment = async () => {
        const confirmDelete = window.confirm('Are you sure you want to delete this assignment?');
        if (!confirmDelete) return;

        try {
            const assignmentRef = doc(db, 'courses', courseName, 'assignments', assignmentName.replace(/-/g, ' '));
            await deleteDoc(assignmentRef);
            alert('Assignment deleted successfully!');
            navigate(`/teacher/${courseName}`); // Redirect to course page after deletion
        } catch (error) {
            console.error('Error deleting assignment:', error);
            alert('Failed to delete assignment. Please try again.');
        }
    };

    const goToGroup = (groupNumber) => {
        navigate(`/teacher/${courseName}/${assignmentName.replace(/\s+/g, '-')}/${groupNumber}`);
    };

    if (!assignmentData) {
        return null; // Render nothing if assignmentData is not available
    }

    const { startDate, endDate, description, numberOfStudents } = assignmentData;

    return (
        <div>
            <NavBar />
            <div className="assignment-detail">
                {/* Header with Assignment Info */}
                <header className="assignment-header">
                    <div className="assignment-info">
                        <h1>{courseName}</h1>
                        <h2>{assignmentName.replace(/-/g, ' ')}</h2>
                    </div>
                    <button className="edit-assignment-btn" onClick={handleEditAssignment}>
                        Edit Assignment
                    </button>
                </header>

                {/* Date Inputs Section */}
                <div className="date-inputs">
                    <div className="date-field">
                        <label>Start Date & Time</label>
                        <input type="text" value={startDate} disabled />
                    </div>
                    <div className="date-field">
                        <label>End Date & Time</label>
                        <input type="text" value={endDate} disabled />
                    </div>
                </div>

                {/* Assignment Description Section */}
                <div className="assignment-description">
                    <label>Assignment Description</label>
                    <textarea value={description} disabled />
                </div>

                {/* Number of Students */}
                <div className="assignment-description">
                    <label>Number of Students</label>
                    <input type="text" value={numberOfStudents} disabled />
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
                            {groups.map((group) => (
                                <tr key={group.groupNumber}>
                                    <td onClick={() => goToGroup(group.groupNumber)} style={{ cursor: 'pointer' }}>
                                        {group.groupNumber}
                                    </td>
                                    <td>{group.students[0] || ''}</td>
                                    <td>{group.students[1] || ''}</td>
                                    <td>{''}</td>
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