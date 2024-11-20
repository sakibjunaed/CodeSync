import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import NavBar from 'Components/NavBar/NavBar';

import './AssignmentDetails.css'

const AssignmentDetails = () => {
    const location = useLocation();
    const { courseCode, assignmentNumber } = location.state || {}; 

    const [inputValue, setInputValue] = useState('');

    var onATeam = false;
    var teamNum = 1;

    const availableTeams = [
        { number: 1, members: [ { name: 'John Doe', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Jane Smith', email: 'janesmith@gmail.com', role: 'Editor'}, { name: 'Sam Johnson', email: 'samjohnson@gmail.com', role: 'Commenter' }]},
        { number: 2, members: [ { name: 'Doe John', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Smith Jane', email: 'johndoe@gmail.com' }]},
        { number: 3, members: [ { name: 'John Doe', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Jane Smith', email: 'johndoe@gmail.com' }, { name: 'Sam Johnson', email: 'johndoe@gmail.com' }, {name: 'John John', email: 'johndoe@gmail.com'}]},
        { number: 4, members: [ { name: 'Sakib Junaed', email: 'johndoe@gmail.com', role: 'Team Leader' },]},
    ];

    const handleChange = (e) => {
        setInputValue(e.target.value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            setInputValue('');
        }
    };

    const formatNames = (team) => {
        const size = team.members.length; 
        return team.members.map((item,index) => {
            if (index < size-1){
                return (item.name)+", "
            }
            else{
                return item.name
            }
        })
    }

    const checkFull = (team) => {
        const size = team.members.length; 
        if (size == 4) {
            return 'Full'
        }
        else {
            return <button className='joinButton'> Join </button>
        } 
    }
    
    const noTeamPage = () => {
        return (
            <div>
                <NavBar />
                <div className='courseCode'>
                    {courseCode}
                </div>
                <div className='assignmentNumber'>
                    {assignmentNumber}
                </div>
                <div className='assignmentDescription'>
                    Assignment Description
                </div>
                <div className='descriptionBox'>
                    This is a description of the assignment
                </div>
                <div className='datesContainer'>
                    <div className='datePostedContainer'>
                        <div className='datePostedTitle'>
                        Date Posted:
                        </div>
                        <div className='datePosted'>
                            31-10-2024
                        </div>
                    </div>
                    <div className='dueDateContainer'>
                        <div className='dueDateTitle'>
                        Due Date:
                        </div>
                        <div className='dueDate'>
                            31-11-2024
                        </div>
                    </div>
                </div>
                <div className='joinTeamTitle'>
                    Join a team
                </div>
                <div>
                    <table border="1" className='teamsTable'>
                    <thead>
                        <tr>
                        <td className='columnTitle'>Team Number</td>
                        <td className='columnTitle'>Members</td>
                        <td className='columnTitle'>Capacity</td>
                        <td></td>

                        </tr>
                    </thead>
                    <tbody>
                        {availableTeams.map((item, index) => (
                            <tr key={index}>
                                <td className='cellData'>{item.number}</td>
                                <td className='cellData'> {formatNames(item)}</td>
                                <td className='cellData'> {(item.members.length)+"/4"} </td>
                                <td className='cellData'>{checkFull(item)}</td>
                            </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
                <div className='createTeamTitle'>
                    Create a team
                </div>
                <div className='buttonDiv'>
                    <button className='createTeamButton'>
                        Create & Join
                    </button>
                </div>
            </div>
        );    
    };

    const onATeamPage = () => {
        return (
            <div>
                <NavBar />
                <div className='courseCode'>
                    {courseCode}
                </div>
                <div className='numberButtonsContainer'>
                    <div>
                        {assignmentNumber}
                    </div>
                    <div style={{marginLeft: '430px'}}>
                        <button className='enterEditorButton'>Enter Editor</button>
                    </div>
                    <div style={{marginLeft: '50px'}}>
                        <button className='viewMetricsButton'>View Metrics</button>
                    </div>
                </div>
                <div className='assignmentDescription'>
                    Assignment Description
                </div>
                <div className='descriptionBox'>
                    This is a description of the assignment
                </div>
                <div className='datesContainer'>
                    <div className='datePostedContainer'>
                        <div className='datePostedTitle'>
                        Date Posted:
                        </div>
                        <div className='datePosted'>
                            31-10-2024
                        </div>
                    </div>
                    <div className='dueDateContainer'>
                        <div className='dueDateTitle'>
                        Due Date:
                        </div>
                        <div className='dueDate'>
                            31-11-2024
                        </div>
                    </div>
                </div>
                <div className='teamMembersTitle'>
                    Team Members (Team 1)
                    <button className='leaveTeamButton'>
                        Leave Team
                    </button>
                </div>
                <div>
                    <table border="1" className='teamMembersTable'>
                    <thead>
                        <tr>
                            <td className='columnTitle'>Name</td>
                            <td className='columnTitle'>Email</td>
                            <td className='columnTitle'>Role</td>
                            <td></td>
                        </tr>
                    </thead>
                    <tbody>
                        {availableTeams[teamNum-1].members.map((item, index) => (
                        <tr key={index}>
                            <td className='cellData'>{item.name}</td>
                            <td className='cellData'> {item.email}</td>
                            <td className='cellData'>
                            <select id="dropdown" name="options" className='cellData'>
                                <option value="Team Leader">Team Leader</option>
                                <option value="Administrator">Administrator</option>
                                <option value="Editor">Editor</option>
                                <option value="Commenter">Commenter</option>
                                <option value="Viewer">Viewer</option>
                            </select>
                            </td>
                            <td className='cellData'><button className='removeButton'> Remove </button></td> 
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
                <div className='addMemberTitle'>
                    Add team member
                </div>
                <div className='addMemberDiv'>
                    <form onSubmit={handleSubmit} className='enterEmail' >
                    <label htmlFor="inputField">Email: </label>
                    <input
                        type="text"
                        id="inputField"
                        value={inputValue}
                        onChange={handleChange}
                        required
                        style={{
                            height: '25px',
                            width: '300px' 
                        }}
                    />
                    <button type="submit" className='submitButton'>Add</button>
                    </form>
                </div>
            </div>
        );
    };
    
    if (onATeam == false){
        return noTeamPage()
    }
    else{
        return onATeamPage()
    }
    
}

export default AssignmentDetails;
