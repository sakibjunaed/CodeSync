import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Assignments.css'
import NavBar from 'Components/NavBar/NavBar';

const Assignments = () => {
    const location = useLocation();
    const { courseCode } = location.state || {}; 
   
    const assignments = ['Assignment 1', 'Assignment 2', 'Assignment 3', 'Assignment 4', 'Assignment 5', 'Assignment 6', ]

    const navigate = useNavigate();
    const handleDivClick = (courseCode, assignmentNumber) => {
        navigate(`/student/${courseCode}/${assignmentNumber.replace(/\s+/g, '-')}`, { state: { courseCode, assignmentNumber } }); 
    };

    const handleLessonClick = (courseCode) => {
        navigate(`/student/${courseCode}/lessons`, { state: { courseCode } }); 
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
                        {assignments.map((number) => (
                                <div key={number} className='assignmentBox'>
                                    <div className='assignmentTitle' onClick={() => handleDivClick(courseCode, number)}>
                                        {number}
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
