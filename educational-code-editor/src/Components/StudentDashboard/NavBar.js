import React from 'react';
import './NavBar.css';
import { FaBell, FaUserCircle, FaHome } from 'react-icons/fa';  // Using Font Awesome icons as an example
import { useNavigate } from 'react-router-dom';

const NavBar = () => {

  const navigate = useNavigate();
  const handleHomeClick = () => {
    navigate('/'); 
  };

  return (
    <div className="nav-bar">
      <div className="nav-bar__left">
        {/* Placeholder for additional items or logo if needed */}
      </div>
      <div className="nav-bar__right">
        <FaHome className="icon" aria-label="Home" onClick={() => handleHomeClick()}/>
        <FaBell className="icon" aria-label="Notifications" />
        <FaUserCircle className="icon" aria-label="User Profile" />
      </div>
    </div>
  );
};

export default NavBar;