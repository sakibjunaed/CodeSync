import React, { useState } from 'react';

const MenuBar = ({ onJoinSession }) => {
    const [sessionId, setSessionId] = useState('');

    const handleJoinSession = () => {
        if (sessionId.trim()) {
            onJoinSession(sessionId);
        }
    };

    return (
        <div style={{ display: 'flex', padding: '10px', backgroundColor: '#EEE' }}>
            <input
                type="text"
                placeholder="Enter Session ID"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                style={{ marginRight: '10px', padding: '5px' }}
            />
            <button onClick={handleJoinSession} style={{ padding: '5px 10px' }}>
                Join Session
            </button>
        </div>
    );
};

export default MenuBar;
