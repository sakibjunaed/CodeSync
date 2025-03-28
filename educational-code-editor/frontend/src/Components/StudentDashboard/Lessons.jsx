import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Lessons.css'
import NavBar from 'Components/NavBar/NavBar';
import { collection, getDocs, doc } from 'firebase/firestore';
import { db } from '../../Firebase/firebase'; // Firebase Firestore initialization

const Lessons = () => {
    const location = useLocation();
    const { courseCode, email } = location.state || {}; 

    const navigate = useNavigate();
    const handleDivClick = (courseCode) => {
        navigate(`/student/${courseCode}/assignments`, { state: { courseCode, email } });
    };

    const handleEnterEditorClick = (lesson) => {
        navigate(`/editor/${lesson}`)
    }

    const [lessons, setLessons] = useState([]);

    useEffect(() => {
        
        async function fetchLessonDetails() {

            const coursesDocRef = doc(db, "courses", courseCode)
            const sessionsColRef = collection(coursesDocRef, "sessions")
            const sessionsSnapshot = await getDocs(sessionsColRef)
            
            let lessonDetails = []

            sessionsSnapshot.forEach((doc) => {
                let lessonInfo = {}
                lessonInfo.name = doc.id
                lessonInfo.startTime = doc.data().startDateTime
                lessonInfo.endTime = doc.data().endDateTime
                lessonDetails.push(lessonInfo)
            })

            setLessons(lessonDetails)
        }

        fetchLessonDetails()        
    }, [])

    const pastLessons = ['Lesson 1', 'Lesson 2', 'Lesson 3',]
    const nextLessons = [{name: 'Lesson 4', date: '2025-10-10 9:00am EST'}, {name: 'Lesson 5', date: '2025-10-31 9:00am EST'}, {name: 'Lesson 6', date: '2025-11-21 9:00am EST'},]
   

    function formatToEST(dateString) {
        const date = new Date(dateString); 
    
        const options = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "America/New_York" 
        };
    
        return new Intl.DateTimeFormat("en-US", options).format(date);
    }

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
                        {lessons.filter(lesson => new Date(lesson.endTime) < new Date()).map((lesson) => (
                                <div className='sessionBox'>
                                    <div className='lessonTitle'>
                                        {lesson.name}
                                    </div>
                                    <button className='button' onClick={() => handleEnterEditorClick(lesson.name)}>
                                        Enter editor
                                    </button>
                                </div>
                            ))}
                    </div>
                    <div className='nextSessionsTitle'>
                        Live & Upcoming Sessions
                    </div>
                    <div className='nextSessionsContainer'>
                        {lessons.filter(lesson => new Date(lesson.endTime) >= new Date() && new Date(lesson.startTime) <= new Date()).map((lesson) => (
                                    <div className='nextSessionBox'>
                                        <div className='lessonTitle'>
                                            Live: {lesson.name}
                                        </div>
                                        <div>
                                            <button className='button' onClick={() => handleEnterEditorClick(lesson.name)}>
                                                Enter editor
                                            </button>
                                        </div>
                                    </div>
                        ))}    
                        {lessons.filter(lesson => new Date(lesson.endTime) >= new Date() && new Date(lesson.startTime) >= new Date()).map((lesson) => (
                                <div className='nextSessionBox'>
                                    <div className='lessonTitle'>
                                        {lesson.name}
                                    </div>
                                    <div className='nextSessionDate'>
                                        Starting: {formatToEST(lesson.startTime)}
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
