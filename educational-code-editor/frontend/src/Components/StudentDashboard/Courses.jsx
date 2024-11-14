import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Courses.css'
import NavBar from 'Components/NavBar/NavBar';

const Courses = () => {

    const enrolledCourses = ['APS360', 'CSC343']
    const availableCourses = ['ECE461', 'ECE421', 'ECE344', 'ECE345']

    const [inputValue, setInputValue] = useState('');
    const [divs, setDivs] = useState(enrolledCourses);
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        setInputValue(e.target.value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim() && availableCourses.includes(inputValue)) {
            setDivs([...divs, inputValue]);
            setInputValue('');
        }
        else{
            alert('Course Not Found')
        }
    };

    const handleDivClick = (courseCode) => {
        navigate(`/student/${courseCode}/lessons`, { state: { courseCode } }); 
    };

    return (
        <div>
            <NavBar />
            <div className='coursesPageTitle'>
                Courses
            </div>
            <div className="divContainer">
                {divs.map((text, index) => (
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
