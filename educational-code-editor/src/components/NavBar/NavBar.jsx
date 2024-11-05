import React from 'react';
import './NavBar.css';
import { FaBell, FaUserCircle } from 'react-icons/fa';  // Using Font Awesome icons as an example

const NavBar = () => {
  return (
    <div className="nav-bar">
      <div className="nav-bar__left">
        {/* Placeholder for additional items or logo if needed */}
      </div>
      <div className="nav-bar__right">
        <FaBell className="icon" aria-label="Notifications" />
        <FaUserCircle className="icon" aria-label="User Profile" />
      </div>
    </div>
  );
};

export default NavBar;
