import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Lessons.css'
import NavBar from 'Components/NavBar/NavBar';

const Lessons = () => {
    const location = useLocation();
    const { courseCode, email } = location.state || {}; 

    const navigate = useNavigate();
    const handleDivClick = (courseCode) => {
        navigate(`/student/${courseCode}/assignments`, { state: { courseCode, email } });
    };

    const pastLessons = ['Lesson 1', 'Lesson 2', 'Lesson 3',]
    const nextLessons = [{name: 'Lesson 4', date: '2025-10-10 9:00am EST'}, {name: 'Lesson 5', date: '2025-10-31 9:00am EST'}, {name: 'Lesson 6', date: '2025-11-21 9:00am EST'},]
   
    return (
        <div>
            <NavBar />
            <div className='lessonsContainer'>
                <div className='sidebar'>
                    <div className='pageTitle'>
                        {courseCode}
                    </div>
                    <div className='lessonsOption'>
                        <u>Lessons</u>
                    </div>
                    <div onClick={() => handleDivClick(courseCode)} className='assignmentsOption'>
                        Assignments
                    </div>
                </div>
                <div className='sessions'>
                    <div className='previousSessionsTitle'>
                        Previous Sessions
                    </div>
                    <div className='previousSessions'>    
                        {pastLessons.map((number) => (
                                <div key={number} className='sessionBox'>
                                    <div className='lessonTitle'>
                                        {number}
                                    </div>
                                    <button className='button'>
                                        Enter editor
                                    </button>
                                </div>
                            ))}
                    </div>
                    <div className='nextSessionsTitle'>
                        Live & Upcoming Sessions
                    </div>
                    <div className='nextSessionsContainer'>    
                        {nextLessons.map((number) => (
                                <div key={number.name} className='nextSessionBox'>
                                    <div className='lessonTitle'>
                                        {number.name}
                                    </div>
                                    <div className='nextSessionDate'>
                                        Starting: {number.date}
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}


export default Lessons;
