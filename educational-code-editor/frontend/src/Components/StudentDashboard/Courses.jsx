import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Courses.css'
import NavBar from 'Components/NavBar/NavBar';
import { db } from '../../Firebase/firebase'; // Firebase Firestore initialization
import { doc, setDoc, getDoc, collection, getDocs, updateDoc } from 'firebase/firestore';

const Courses = () => {

    const location = useLocation();
    const { email } = location.state || {}; 

    const backend = 'http://localhost:8000'
    const [availableCourses, setAvailableCourses] = useState([]);
    const [enrolledCourses, setEnrolledCourses] = useState([]);

    useEffect(() => {
        async function fetchAvailableCourses() {
            const coursesDocs = await getDocs(collection(db, 'courses'))
            let courseIds = []
            coursesDocs.forEach((doc) => courseIds.push(doc.id))
            setAvailableCourses(courseIds)
        }

        async function fetchEnrolledCourses() {
            const userDoc = await getDoc(doc(db, 'users', email))
            const enrolledCourses = Object.keys(userDoc.data().courses)
            setEnrolledCourses(enrolledCourses)
        }

        fetchAvailableCourses()
        fetchEnrolledCourses()
    }, [])

    const [inputValue, setInputValue] = useState('');
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        setInputValue(e.target.value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim() && availableCourses.includes(inputValue)) {

            if(enrolledCourses.includes(inputValue)) {
                alert(`Already enrolled in ${inputValue}`)
            }

            else{
                async function enrollCourse() {
                    const userDoc = doc(db, 'users', email)
                    await updateDoc(userDoc, {[`courses.${inputValue}`]: 0})
                }

                setEnrolledCourses([...enrolledCourses, inputValue])
                setInputValue('');
                enrollCourse()
            }
        }
        else{
            alert('Course Not Found')
        }
    };

    const handleDivClick = (courseCode) => {
        navigate(`/student/${courseCode}/lessons`, { state: { courseCode, email } }); 
    };

    return (
        <div>
            <NavBar />
            <div className='coursesPageTitle'>
                Courses
            </div>
            <div className="divContainer">
                {enrolledCourses.map((text, index) => (
                    <div key={index} className="clickableDiv" onClick={() => handleDivClick(text)}>
                        {text}
                    </div>
                ))}
            </div>
            <div className='joinCourse'>
                Join a course
            </div>
            <form onSubmit={handleSubmit} className='inputForm' >
                <label htmlFor="inputField">Enter Course Code: </label>
                <input className='inputBox' type="text" id="inputField" value={inputValue} onChange={handleChange} required/>
                <button className='submitButton' type="submit">Enrol</button>
            </form>
        </div>
    );
}

export default Courses;
