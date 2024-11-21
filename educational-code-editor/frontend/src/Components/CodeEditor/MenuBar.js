import React, { useState } from 'react';
import MenuButtonComponent from './MenuButtonComponent';

const MenuBar = ({ onJoinSession }) => {
    const [sessionId, setSessionId] = useState('');

    const fileMenuItems = [
        { label: 'New File', onClick: () => console.log('New File') },
        { label: 'Open', onClick: () => console.log('Open File') },
        { label: 'Save As...', onClick: () => console.log('Save File') },
        { label: 'Open Recent', onClick: () => console.log('Open Recent') },
        { label: 'Move File to...', onClick: () => console.log('Move File') }
      ];
    
    const editMenuItems = [
        { label: 'New Terminal', onClick: () => console.log('New Terminal') },
        { label: 'Run Task', onClick: () => console.log('Run Task') },
        { label: 'Configure Task', onClick: () => console.log('Configure Task') },
        { label: 'Edit Json File', onClick: () => console.log('Edit Json File') }
    ];

    const runMenuItems = [
        { label: 'Placeholder', onClick: () => console.log('Placeholder Clicked') }
    ];

    const terminalMenuItems = [
        { label: 'Placeholder', onClick: () => console.log('Placeholder Clicked') }
    ];

    const settingMenuItems = [
        { label: 'Placeholder', onClick: () => console.log('Placeholder Clicked') }
    ];

    const sessionMenuItems = [
        { label: 'Session Info', onClick: () => console.log('Session Info') },
        { label: 'Join New Session', onClick: () => console.log('Join New Session') },
        { label: 'Leave Session', onClick: () => console.log('Leave Session') },
        { label: 'Enter Video Chat', onClick: () => console.log('Enter Video Chat') },
        { label: 'Session Configuration', onClick: () => console.log('Session Configuration') },
        { label: 'Create New Session', onClick: () => console.log('Create New Session') }
    ];

    const handleJoin = () => {
        if (sessionId.trim()) {
            onJoinSession(sessionId);
        }
    };

    return (
        <div style={{ display: 'flex', padding: '10px', backgroundColor: '#EEE', color: '#fff' }}>
            <MenuButtonComponent label="File" items={fileMenuItems} />
            <MenuButtonComponent label="Edit" items={editMenuItems} />
            <MenuButtonComponent label="Run" items={runMenuItems} />
            <MenuButtonComponent label="Terminal" items={terminalMenuItems} />
            <MenuButtonComponent label="Setting" items={settingMenuItems} />
            <MenuButtonComponent label="Session" items={sessionMenuItems} />
            <input
                type="text"
                placeholder="Enter Session ID"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                style={{ marginRight: '10px', padding: '5px' }}
            />
            <button onClick={handleJoin} style={{ padding: '5px 10px' }}>
                Join Session
            </button>
        </div>
    );
};

export default MenuBar;
