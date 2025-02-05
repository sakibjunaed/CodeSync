import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Assignments.css'
import NavBar from 'Components/NavBar/NavBar';
import { db } from '../../Firebase/firebase'; // Firebase Firestore initialization
import { doc, setDoc, getDoc, collection, getDocs, updateDoc } from 'firebase/firestore';


const Assignments = () => {

    const location = useLocation();
    const { courseCode, email } = location.state || {}; 

    const backend = 'http://localhost:8000'
    const [availableAssignments, setAvailableAssignments] = useState([]);
    
    useEffect(() => {
        async function fetchAvailableAssignments() {
            const assignmentsColRef = collection(doc(db, 'courses', courseCode), 'assignments')
            const assignmentsSnap = await getDocs(assignmentsColRef)
            const assignmentNums = assignmentsSnap.docs.map(doc => doc.id)
            setAvailableAssignments(assignmentNums)
        }
        fetchAvailableAssignments()
    }, [])
   
    //const assignments = ['Assignment 1', 'Assignment 2', 'Assignment 3', 'Assignment 4', 'Assignment 5', 'Assignment 6', ]

    const navigate = useNavigate();
    const handleDivClick = (courseCode, assignmentNumber) => {
        navigate(`/student/${courseCode}/${assignmentNumber.replace(/\s+/g, '-')}`, { state: { courseCode, assignmentNumber, email } }); 
    };

    const handleLessonClick = (courseCode) => {
        navigate(`/student/${courseCode}/lessons`, { state: { courseCode, email } }); 
    };
    
    return (
        <div>
            <NavBar />
            <div className='courseCode'>
                {courseCode}
            </div>
            <div className='assignmentsContainer'>
                <div className='sidebar'>
                    <div onClick={() => handleLessonClick(courseCode)} className='lessonsOption2'>
                        Lessons
                    </div>
                    <div className='assignmentsOption2'>
                        <u>Assignments</u>
                    </div>
                </div>
                <div className='assignmentsSection'>
                    <div className='assignments'>    
                        {availableAssignments.map((number) => (
                                <div key={number} className='assignmentBox'>
                                    <div className='assignmentTitle' onClick={() => handleDivClick(courseCode, number)}>
                                        Assignment {number}
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Assignments;
