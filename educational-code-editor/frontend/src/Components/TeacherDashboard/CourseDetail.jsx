import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

import NavBar from 'Components/NavBar/NavBar';
import { db } from '../../Firebase/firebase';
import { doc, setDoc, getDocs, getDoc, collection } from 'firebase/firestore';

import './CourseDetail.css';

const CourseDetail = () => {
    const { courseName } = useParams();
    const navigate = useNavigate();

    const [isSessionOpen, setIsSessionOpen] = useState(false);
    const [isJoinProjectOpen, setIsJoinProjectOpen] = useState(false);
    const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

    const [createSessionData, setCreateSessionData] = useState({
        sessionName: '',
        startDateTime: '',
        endDateTime: '',
    });

    const [assignments, setAssignments] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [students, setStudents] = useState([]);
    const [projectData, setProjectData] = useState({ assignment: '', group: '' });
    const [newStudentEmail, setNewStudentEmail] = useState('');
    const [addStudentError, setAddStudentError] = useState('');
    const [groups, setGroups] = useState([]);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const studentsRef = collection(db, `courses/${courseName}/students`);
                const querySnapshot = await getDocs(studentsRef);
                const fetchedStudents = querySnapshot.docs.map((doc) => ({
                    email: doc.id,
                    ...doc.data(),
                }));
                setStudents(fetchedStudents);
            } catch (error) {
                console.error('Error fetching students:', error.message);
            }
        };

        const fetchAssignments = async () => {
            try {
                const assignmentsRef = collection(db, `courses/${courseName}/assignments`);
                const querySnapshot = await getDocs(assignmentsRef);
                const fetchedAssignments = querySnapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setAssignments(fetchedAssignments);
            } catch (error) {
                console.error('Error fetching assignments:', error.message);
            }
        };

        const fetchSessions = async () => {
            try {
                const sessionsRef = collection(db, `courses/${courseName}/sessions`);
                const querySnapshot = await getDocs(sessionsRef);
                const fetchedSessions = querySnapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setSessions(fetchedSessions);
            } catch (error) {
                console.error('Error fetching sessions:', error.message);
            }
        };

        const fetchGroups = async () => {
            if (!projectData.assignment) {
                setGroups([]); // Clear groups if no assignment is selected
                return;
            }

            console.log(projectData.assignment)

            try {
                const groupsRef = collection(db, `courses/${courseName}/groups`);
                const querySnapshot = await getDocs(groupsRef);
                const fetchedGroups = querySnapshot.docs
                    .map((doc) => ({ id: doc.id, ...doc.data() }))
                    .filter((group) => group.assignment === projectData.assignment); // Filter by selected assignment

                setGroups(fetchedGroups);
            } catch (error) {
                console.error('Error fetching groups:', error.message);
            }
        };

        fetchStudents();
        fetchAssignments();
        fetchSessions();
        fetchGroups();
    }, [projectData.assignment, courseName]);

    const handleSessionToggle = () => setIsSessionOpen((prev) => !prev);
    const handleJoinProjectToggle = () => setIsJoinProjectOpen((prev) => !prev);
    const handleAddStudentToggle = () => setIsAddStudentModalOpen((prev) => !prev);
    

    const goToAssignment = (assignmentName) => {
        navigate(`/teacher/${courseName}/${assignmentName.replace(/\s+/g, '-')}`);
    };
    const goToCreateAssignment = () => {
        navigate(`/teacher/${courseName}/create-assignment`);
    };
    const goToProject = () => {
        navigate(`/editor/${projectData.group}`)
    }
    const goToLesson = (lessonId) => {
        navigate(`/editor/${lessonId}`)
    }

    const addStudent = async () => {
        setAddStudentError('');
        try {
            const studentRef = doc(db, `courses/${courseName}/students`, newStudentEmail);
            const existingStudentSnap = await getDoc(studentRef);

            if (existingStudentSnap.exists()) {
                setAddStudentError('The student is already enrolled in this course.');
                return;
            }

            const userDocRef = doc(db, 'users', newStudentEmail);
            const userDocSnap = await getDoc(userDocRef);

            if (!userDocSnap.exists()) {
                setAddStudentError('The email does not exist in the system.');
                return;
            }

            const userData = userDocSnap.data();
            if (userData.isTeacher) {
                setAddStudentError('The user is a teacher and cannot be added as a student.');
                return;
            }

            await setDoc(studentRef, {
                firstName: userData.firstName,
                lastName: userData.lastName,
            });

            setStudents((prevStudents) => [
                ...prevStudents,
                { email: newStudentEmail, firstName: userData.firstName, lastName: userData.lastName },
            ]);

            setNewStudentEmail('');
            alert('Student added successfully!');
        } catch (error) {
            console.error('Error adding student:', error.message);
            setAddStudentError('Error adding student: ' + error.message);
        }
    };

    const createSession = async () => {
        const { sessionName, startDateTime, endDateTime } = createSessionData;

        try {
            const courseSessionRef = doc(db, `courses/${courseName}/sessions`, sessionName);
            const sessionRef = doc(db, 'sessions', sessionName);
            const courseStudentsRef = collection(db, `courses/${courseName}/students`);
            const courseTeachersRef = collection(db, `courses/${courseName}/teachers`);

            const studentsSnap = await getDocs(courseStudentsRef);
            const teachersSnap = await getDocs(courseTeachersRef);
            const participantEmails = [
                ...studentsSnap.docs.map((doc) => doc.id),
                ...teachersSnap.docs.map((doc) => doc.id),
            ];

            await setDoc(courseSessionRef, {
                startDateTime,
                endDateTime,
            });

            await setDoc(sessionRef, {
                code: '# Start coding here!',
                participants: participantEmails,
            });

            // Add the new session to the sessions state
            setSessions((prevSessions) => [
                ...prevSessions,
                {
                    id: sessionName,
                    startDateTime,
                    endDateTime,
                },
            ]);

            alert('Session created successfully!');
        } catch (error) {
            console.error('Error creating a session:', error.message);
            alert('Error creating a session: ' + error.message);
        }
    };

    return (
        <div>
            <NavBar />
            <div className="course-detail-page">
                <h1>{courseName}</h1>

                <div className="dropdown-section">
                    <div className="session-dropdown">
                        <button onClick={handleSessionToggle} className="dropdown-header">
                            Create a Session
                            {isSessionOpen ? <FaChevronUp className="dropdown-icon" /> : <FaChevronDown className="dropdown-icon" />}
                        </button>
                        {isSessionOpen && (
                            <div className="dropdown-content">
                                <label>
                                    Name
                                    <input
                                        type="text"
                                        value={createSessionData.sessionName}
                                        onChange={(e) =>
                                            setCreateSessionData({ ...createSessionData, sessionName: e.target.value })
                                        }
                                        placeholder="Session Name"
                                        className="course-input-create"
                                    />
                                </label>
                                <label>
                                    Start Date & Time
                                    <input
                                        type="datetime-local"
                                        value={createSessionData.startDateTime}
                                        onChange={(e) =>
                                            setCreateSessionData({ ...createSessionData, startDateTime: e.target.value })
                                        }
                                        className="course-input-create"
                                    />
                                </label>
                                <label>
                                    End Date & Time
                                    <input
                                        type="datetime-local"
                                        value={createSessionData.endDateTime}
                                        onChange={(e) =>
                                            setCreateSessionData({ ...createSessionData, endDateTime: e.target.value })
                                        }
                                        className="course-input-create"
                                    />
                                </label>
                                <button className="create-session-btn" onClick={createSession}>
                                    Create
                                </button>
                            </div>
                        )}
                    </div>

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
                                        className="course-input-join"
                                    >
                                        <option value="">Select Assignment</option>
                                        {assignments.map((assignment) => (
                                            <option key={assignment.id} value={assignment.assignmentName}>
                                                {assignment.assignmentName}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Group
                                    <select
                                        value={projectData.group}
                                        onChange={(e) => setProjectData({ ...projectData, group: e.target.value })}
                                        className="course-input-join"
                                        disabled={!projectData.assignment}
                                    >
                                        <option value="">Select Group</option>
                                        {groups.map((group) => (
                                            <option key={group.id} value={group.id}>
                                                {group.id}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <button className="join-project-btn" onClick={goToProject}>Join</button>
                            </div>
                        )}
                    </div>
                </div>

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
                            {assignments.map((assignment) => (
                                <tr key={assignment.id}>
                                    <td
                                        onClick={() => goToAssignment(assignment.assignmentName)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        {assignment.assignmentName}
                                    </td>
                                    <td>{assignment.startDate}</td>
                                    <td>{assignment.endDate}</td>
                                    <td>
                                        {
                                            (() => {
                                                const currentDate = new Date();
                                                const startDate = new Date(assignment.startDate);
                                                const endDate = new Date(assignment.endDate);

                                                if (currentDate >= startDate && currentDate <= endDate) {
                                                    return 'Ongoing';
                                                } else if (currentDate < startDate) {
                                                    return 'Upcoming';
                                                } else if (currentDate > endDate) {
                                                    return 'Finished';
                                                }
                                            })()
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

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
                            {sessions.map((session) => (
                                <tr key={session.id}>
                                    <td onClick={() => goToLesson(session.id)}
                                        style={{ cursor: 'pointer' }} 
                                    >{session.id}</td>
                                    <td>{session.startDateTime}</td>
                                    <td>{session.endDateTime}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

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
                            {addStudentError && <p className="error-message">{addStudentError}</p>}
                            <div class="modal-btn-container">
                                <button onClick={addStudent} className="modal-btn">Add</button>
                                <button onClick={handleAddStudentToggle} className="modal-btn">Close</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseDetail;
