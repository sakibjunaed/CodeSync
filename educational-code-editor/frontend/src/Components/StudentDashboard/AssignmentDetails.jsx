import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { db } from '../../Firebase/firebase'; // Firebase Firestore initialization
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, deleteDoc, arrayRemove, arrayUnion } from 'firebase/firestore';
import NavBar from 'Components/NavBar/NavBar';

import './AssignmentDetails.css'

const AssignmentDetails = () => {

    const navigate = useNavigate();
    const location = useLocation();
    const { courseCode, assignmentNumber, email } = location.state || {}; 

    const backend = 'http://localhost:8000'
    const [assignmentDetails, setAssignmentDetails] = useState({});
    const [userTeamId, setUserTeamId] = useState();
    const [teamInfo, setTeamInfo] = useState({});
    const [allTeams, setAllTeams] = useState([])
    const [currentUserRole, setUserRole] = useState()

    useEffect(() => {
        
        async function fetchTeamDetails() {
            const assignmentDoc = await getDoc(doc(db, 'courses', courseCode, 'assignments', assignmentNumber))
            setAssignmentDetails(assignmentDoc.data())
            const userDoc = await getDoc(doc(db, 'users', email))
            const groupId = userDoc.data().courses[courseCode]
            setUserTeamId(groupId)
            if(groupId != 0){
                const groupDoc = await getDoc(doc(db, 'courses', courseCode, 'groups', String(groupId)))
                let teamDetails = {}
                teamDetails.members = []
                for (const member of groupDoc.data().members){
                    if (member.email == email){
                        setUserRole(member.role)
                    }
                    let userDetails = {}
                    const memberDoc = await getDoc(doc(db, 'users', member.email ))
                    userDetails.fullName = memberDoc.data().firstName.charAt(0).toUpperCase()+memberDoc.data().firstName.slice(1) + " " + memberDoc.data().lastName.charAt(0).toUpperCase()+memberDoc.data().lastName.slice(1)
                    userDetails.email = member.email
                    userDetails.role = member.role
                    teamDetails.members.push(userDetails)
                }
                setTeamInfo(teamDetails)
                
            }

            const groupsColRef = collection(doc(db, 'courses', courseCode), 'groups')
            const allGroupDocs = await getDocs(groupsColRef)
            const groupIds = []
            allGroupDocs.forEach((doc) => {
                groupIds.push(doc.id)
            })
            let allGroups = []
            //console.log(groupIds)
            for (const groupId of groupIds){
                let teamInfo = {}
                const groupDoc = await getDoc(doc(db, 'courses', courseCode, 'groups', groupId))
                teamInfo.teamNum = groupId
                teamInfo.memberNames = []
                let members = groupDoc.data().members
                for (const member of members){
                    const memberDoc = await getDoc(doc(db, 'users', member.email))
                    teamInfo.memberNames.push(memberDoc.data().firstName.charAt(0).toUpperCase()+memberDoc.data().firstName.slice(1) + " " + memberDoc.data().lastName.charAt(0).toUpperCase()+memberDoc.data().lastName.slice(1)) 
                }
                allGroups.push(teamInfo)
            }
            setAllTeams(allGroups)
            
        }

        fetchTeamDetails()        
    }, [])

    const [inputValue, setInputValue] = useState('');

    var onATeam = userTeamId == 0 ? false : true
    var teamNum = 4;  

    const availableTeams = [
        { number: 1, members: [ { name: 'John Doe', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Jane Smith', email: 'janesmith@gmail.com', role: 'Editor'}, { name: 'Sam Johnson', email: 'samjohnson@gmail.com', role: 'Commenter' }]},
        { number: 2, members: [ { name: 'Doe John', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Smith Jane', email: 'johndoe@gmail.com' }]},
        { number: 3, members: [ { name: 'John Doe', email: 'johndoe@gmail.com', role: 'Team Leader' }, { name: 'Jane Smith', email: 'johndoe@gmail.com' }, { name: 'Sam Johnson', email: 'johndoe@gmail.com' }, {name: 'John John', email: 'johndoe@gmail.com'}]},
        { number: 4, members: [ { name: 'Sakib Junaed', email: 'johndoe@gmail.com', role: 'Team Leader' },]},
    ];

    const handleCreateJoinClick = async () => {

        const groupsColRef = collection(doc(db, 'courses', courseCode), 'groups')
        const groupsSnap = await getDocs(groupsColRef)
        const groupNums = groupsSnap.docs.map(doc => doc.id)
        var newGroupNum = undefined
        groupNums.length > 0 ? newGroupNum = Math.max(...groupNums)+1 : newGroupNum = 1

        const newGroupRef = doc(doc(db, 'courses', courseCode), 'groups', String(newGroupNum))
        await setDoc(newGroupRef, {
            members: [{email: email, role: "team leader"}]
        })

        const userDocRef = doc(db, 'users', email)
        await updateDoc(userDocRef, {
            [`courses.${courseCode}`]: newGroupNum
        })

        window.location.reload();
    };

    const handleLeaveTeamClick = async () => {

        const userDoc = doc(db, 'users', email)

        await updateDoc(userDoc, {
            [`courses.${courseCode}`] : 0
        })

        const groupDocRef = doc(db, 'courses', courseCode, 'groups', String(userTeamId))

        const groupDoc = await getDoc(groupDocRef)

        let members = groupDoc.data().members
        
        if (members.length == 1){
            await deleteDoc(groupDocRef)
        }
        else{
            const updatedTeam = members.filter(member => member["email"] !== email)
            await updateDoc(groupDocRef, {
                members: updatedTeam
            })
        }

        window.location.reload();
    };

    const handleRemoveMemberClick = async (email) => {

        const userDoc = doc(db, 'users', email)

        await updateDoc(userDoc, {
            [`courses.${courseCode}`] : 0
        })

        const groupDocRef = doc(db, 'courses', courseCode, 'groups', String(userTeamId))

        const groupDoc = await getDoc(groupDocRef)

        let members = groupDoc.data().members
        
        if (members.length == 1){
            await deleteDoc(groupDocRef)
        }
        else{
            const updatedTeam = members.filter(member => member["email"] !== email)
            await updateDoc(groupDocRef, {
                members: updatedTeam
            })
        }

        window.location.reload();

    }

    const handleChange = (e) => {
        setInputValue(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            setInputValue('');
        }
        
        if (teamInfo.members.length == 4) {
            alert("Group is full")
            return
        }

        const userDocRef = doc(db, "users", inputValue)
        const userDoc = await getDoc(userDocRef)
        if (userDoc.exists()){

            let enrolledCourses = userDoc.data().courses

            if (courseCode in enrolledCourses && enrolledCourses[courseCode] == 0){
                await updateDoc(userDocRef, {
                    [`courses.${courseCode}`] : userTeamId
                })

                const groupDocRef = doc(db, 'courses', courseCode, 'groups', String(userTeamId))

                await updateDoc(groupDocRef, {
                    members: arrayUnion({email: inputValue, role: "editor"})
                })
                
        
                window.location.reload();
            }
            else if (courseCode in enrolledCourses && enrolledCourses[courseCode] != 0){
                alert("Student is already in a group")
            }
            else if (courseCode in enrolledCourses == false){
                alert("Student is not enrolled in the course")
            }
        }
        else{
            alert("User not found")
        }
    };

    const updateRole = async (newRole, email) => {
        const groupDocRef = doc(db, 'courses', courseCode, 'groups', String(userTeamId))
    
        const group = await getDoc(groupDocRef)

        const newGroupData = group.data().members.map(member => member.email === email ? {...member, role: newRole} : member)
        console.log(newGroupData)
        await updateDoc(groupDocRef, {
            members: newGroupData
        })
    }

    const RoleDropdown = ({ userRole, userEmail }) => {
        const roles = ["team leader", "administrator", "editor", "commenter"];
        const [selectedRole, setSelectedRole] = useState(userRole);
      
        // Function to generate dropdown options
        const getRoleOptions = () => {
          return roles.filter((role) => role !== userRole).map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ));
        };
      
        // Handle change event
        const handleChange = (event) => {
          setSelectedRole(event.target.value);
          updateRole(event.target.value, userEmail)
        };
      
        if (currentUserRole == "team leader" || currentUserRole == "administrator"){
            return (
                <div>
                    <select value={selectedRole} onChange={handleChange}>
                    <option value={userRole}>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</option>
                    {getRoleOptions()}
                    </select>
                </div>
            );
        }
        else{
            return userRole.charAt(0).toUpperCase() + userRole.slice(1)
        }
      };

      const RemoveButton = ({ userEmail, userRole }) => {
      
        if ((currentUserRole == "administrator" && userRole != "team leader") || (currentUserRole == "team leader")){
            return (
                <button className='removeButton' onClick={() => handleRemoveMemberClick(userEmail)}> Remove </button>
            );
        }
        else{
            return
        }
      };

      const AddGroupMember = () => {
        if (currentUserRole == "administrator" || currentUserRole == "team leader"){
            return (
                <div>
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
        }
        else{
            return <div style={{height: '100px'}}> </div>
        }
      };

    const formatNames = (team) => {
        const size = team.length; 
        return team.map((item,index) => {
            if (index < size-1){
                return (item)+", "
            }
            else{
                return item
            }
        })
        
    }

    const checkFull = (teamMemberNames, teamNum) => {
        const size = teamMemberNames.length; 
        if (size == 4) {
            return 'Full'
        }
        else {
            return <button className='joinButton' onClick={() => handleJoinGroupClick(teamNum)}> Join </button>
        } 
    }
    
    const handleJoinGroupClick = async (teamNum) => {
        
        const userDoc = doc(db, 'users', email)

        await updateDoc(userDoc, {
            [`courses.${courseCode}`] : teamNum
        })

        const groupDocRef = doc(db, 'courses', courseCode, 'groups', teamNum)

    
        await updateDoc(groupDocRef, {
            members: arrayUnion({email: email, role: "editor"})
        })
        

        window.location.reload();

    }
    const handleAddMemberClick = async (teamNum) => {
        
        const userDoc = doc(db, 'users', email)

        await updateDoc(userDoc, {
            [`courses.${courseCode}`] : teamNum
        })

        const groupDocRef = doc(db, 'courses', courseCode, 'groups', teamNum)

    
        await updateDoc(groupDocRef, {
            members: arrayUnion(email)
        })
        

        window.location.reload();

    }

    const handleEnterEditorClick = () => {
        navigate('/editor')
    }

    function formatToEST(dateString) {
        if(dateString != undefined){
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
    }

    const noTeamPage = () => {
        return (
            <div>
                <NavBar />
                <div className='courseCode'>
                    {courseCode}
                </div>
                <div className='assignmentNumber'>
                    <h1>Assignment {assignmentNumber}: {assignmentDetails.title}</h1>
                </div>
                <div className='assignmentDescription'>
                    Assignment Description
                </div>
                <div className='descriptionBox'>
                    {assignmentDetails.description}
                </div>
                <div className='datesContainer'>
                    <div className='datePostedContainer'>
                        <div className='datePostedTitle'>
                        Date Posted:
                        </div>
                        <div className='datePosted'>
                            {formatToEST(assignmentDetails.startDate)}
                        </div>
                    </div>
                    <div className='dueDateContainer'>
                        <div className='dueDateTitle'>
                        Due Date:
                        </div>
                        <div className='dueDate'>
                            {formatToEST(assignmentDetails.endDate)}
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
                        <td className='columnTitle'>Join</td>

                        </tr>
                    </thead>
                    <tbody>
                        {allTeams.map((item, index) => (
                            <tr key={index}>
                                <td className='cellData'>{item.teamNum}</td>
                                <td className='cellData'> {formatNames(item.memberNames)}</td>
                                <td className='cellData'> {(item.memberNames.length)+"/4"} </td>
                                <td className='cellData'>{checkFull(item.memberNames, item.teamNum)}</td>
                            </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
                <div className='createTeamTitle'>
                    Create a team
                </div>
                <div className='buttonDiv'>
                    <button className='createTeamButton' onClick={() => handleCreateJoinClick()}>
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
                        Assignment {assignmentNumber}
                    </div>
                    <div style={{marginLeft: '430px'}}>
                        <button className='enterEditorButton' onClick={() => handleEnterEditorClick()}>Enter Editor</button>
                    </div>
                    <div style={{marginLeft: '50px'}}>
                        <button className='viewMetricsButton'>View Metrics</button>
                    </div>
                </div>
                <div className='assignmentDescription'>
                    Assignment Description
                </div>
                <div className='descriptionBox'>
                    {assignmentDetails.description}
                </div>
                <div className='datesContainer'>
                    <div className='datePostedContainer'>
                        <div className='datePostedTitle'>
                        Date Posted:
                        </div>
                        <div className='datePosted'>
                            {formatToEST(assignmentDetails.startDate)}
                        </div>
                    </div>
                    <div className='dueDateContainer'>
                        <div className='dueDateTitle'>
                        Due Date: 
                        </div>
                        <div className='dueDate'>
                            {formatToEST(assignmentDetails.endDate)}
                        </div>
                    </div>
                </div>
                <div className='teamMembersTitle'>
                    Team Members (Team {userTeamId})
                    <button className='leaveTeamButton' onClick={() => handleLeaveTeamClick()}>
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
                        {(Object.keys(teamInfo).length === 0) ? console.log("Loading"): (teamInfo.members.map((item, index) => (
                        <tr key={index}>
                            <td className='cellData'>{item.fullName}</td>
                            <td className='cellData'> {item.email}</td>
                            <td className='cellData'>
                                <RoleDropdown userRole={item.role} userEmail={item.email} />
                            </td>
                            <td className='cellData'>
                                <RemoveButton userEmail={item.email} userRole={item.role} />
                            </td> 
                        </tr>
                        )))}
                    </tbody>
                    </table>
                </div>
                {AddGroupMember()}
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
