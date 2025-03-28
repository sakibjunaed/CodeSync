import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../Firebase/firebase";

import NavBar from "Components/NavBar/NavBar";

import "./EditAssignment.css";

const EditAssignment = () => {
    const navigate = useNavigate();
    const { courseName, assignmentName } = useParams();

    const [assignmentData, setAssignmentData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch assignment data from Firestore
    useEffect(() => {
        const fetchAssignmentData = async () => {
            try {
                const assignmentRef = doc(
                    db,
                    "courses",
                    courseName,
                    "assignments",
                    assignmentName.replace(/-/g, " ")
                );
                const docSnap = await getDoc(assignmentRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setAssignmentData({
                        assignmentName: data.assignmentName || "",
                        numberOfStudents: data.numberOfStudents || 0,
                        startDate: data.startDate || "",
                        endDate: data.endDate || "",
                        description: data.description || "",
                    });
                } else {
                    console.error("No such document!");
                }
            } catch (error) {
                console.error("Error fetching assignment data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAssignmentData();
    }, [courseName, assignmentName]);

    const handleUpdateAssignment = async () => {
        try {
            const oldAssignmentRef = doc(
                db,
                "courses",
                courseName,
                "assignments",
                assignmentName.replace(/-/g, " ")
            );

            // Check if the assignment name has changed
            const isNameChanged = assignmentName !== assignmentData.assignmentName;
    
            if (isNameChanged) {
                const newAssignmentRef = doc(
                    db,
                    "courses",
                    courseName,
                    "assignments",
                    assignmentData.assignmentName.replace(/\s+/g, " ")
                );
    
                // Copy existing data (to avoid losing fields)
                const oldAssignmentSnap = await getDoc(oldAssignmentRef);
                if (!oldAssignmentSnap.exists()) {
                    alert("Assignment not found!");
                    return;
                }
                const oldData = oldAssignmentSnap.data();
    
                // Delete the old document
                await deleteDoc(oldAssignmentRef);

                // Create a new document with merged data
                await setDoc(newAssignmentRef, {
                    ...oldData, // Preserve other fields
                    assignmentName: assignmentData.assignmentName,
                    numberOfStudents: Number(assignmentData.numberOfStudents),
                    startDate: assignmentData.startDate,
                    endDate: assignmentData.endDate,
                    description: assignmentData.description,
                });
            } else {
                // Update the existing document if the name hasn't changed
                await updateDoc(oldAssignmentRef, {
                    assignmentName: assignmentData.assignmentName,
                    numberOfStudents: Number(assignmentData.numberOfStudents),
                    startDate: assignmentData.startDate,
                    endDate: assignmentData.endDate,
                    description: assignmentData.description,
                });
            }
    
            alert("Assignment updated successfully!");
            navigate(`/teacher/${courseName}`);
        } catch (error) {
            console.error("Error updating assignment:", error);
            alert("Failed to update assignment. Please try again.");
        }
    };    

    const handleInputChange = (field, value) => {
        setAssignmentData((prevData) => ({
            ...prevData,
            [field]: value,
        }));
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!assignmentData) {
        return null; // Render nothing if assignmentData is not available
    }

    const {
        assignmentName: name,
        numberOfStudents,
        startDate,
        endDate,
        description,
    } = assignmentData;

    return (
        <div>
            <NavBar />
            <div className="edit-assignment">
                {/* Header with Assignment Info */}
                <header className="assignment-header">
                    <div className="assignment-info">
                        <h1>{courseName}</h1>
                        <h2>Edit {assignmentName.replace(/-/g, " ")}</h2>
                    </div>
                </header>

                {/* Form for Editing Assignment */}
                <form className="assignment-form">
                    <div className="form-group">
                        <label>Assignment Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                                handleInputChange("assignmentName", e.target.value)
                            }
                            placeholder="Assignment Name"
                        />
                    </div>

                    <div className="form-group">
                        <label>Number of Students</label>
                        <input
                            type="number"
                            value={numberOfStudents}
                            onChange={(e) =>
                                handleInputChange("numberOfStudents", e.target.value)
                            }
                            placeholder="Number of Students"
                        />
                    </div>

                    <div className="form-group">
                        <label>Start Date & Time</label>
                        <input
                            type="datetime-local"
                            value={startDate}
                            onChange={(e) => handleInputChange("startDate", e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>End Date & Time</label>
                        <input
                            type="datetime-local"
                            value={endDate}
                            onChange={(e) => handleInputChange("endDate", e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Assignment Description</label>
                        <textarea
                            value={description}
                            onChange={(e) =>
                                handleInputChange("description", e.target.value)
                            }
                            placeholder="Assignment Description"
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="update-btn"
                            onClick={handleUpdateAssignment}
                        >
                            Update Assignment
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAssignment;
