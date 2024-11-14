import React from 'react';

import NavBar from 'Components/NavBar/NavBar';

import './GroupDetail.css';

const GroupDetail = () => {
  return (
    <div>
        <NavBar />
        <div className="group-detail">
            <div className="group-detail-content">
            <h1>CSC384</h1>
            <h2>Assignment 1</h2>
            <p>Group 1</p>
            </div>
        </div>
    </div>

  );
};

export default GroupDetail;
