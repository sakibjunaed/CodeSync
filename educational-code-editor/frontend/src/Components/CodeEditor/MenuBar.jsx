import React, { useState } from 'react';
import MenuButtonComponent from './MenuButtonComponent';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, TextField } from '@mui/material'; // Import Dialog and related components

const MenuBar = ({ onJoinSession, onCurFileNameChange, curFileName }) => {
    const [sessionId, setSessionId] = useState('');
    const [openModal, setOpenModal] = useState(false);  // State to control the modal visibility
    
    const [openModalFilename, setOpenModalFilename] = useState(false);  // for CurFileName
    const [tempFileName, setTempFileName] = useState(curFileName);

    const fileMenuItems = [
        { label: 'New File', onClick: () => console.log('New File') },
        {
            label: 'Open',
            onClick: () => {
              setOpenModalFilename(true);
              setTempFileName(curFileName);
            }
          },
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
        { 
            label: 'Join New Session', 
            onClick: () => setOpenModal(true) // Opens the modal
        },
        { label: 'Leave Session', onClick: () => console.log('Leave Session') },
        { label: 'Enter Video Chat', onClick: () => console.log('Enter Video Chat') },
        { label: 'Session Configuration', onClick: () => console.log('Session Configuration') }
    ];

    const handleJoin = () => {
        if (sessionId.trim()) {
            onJoinSession(sessionId);
            setOpenModal(false);  // Close the modal after joining the session
        }
    };

    const handleUpdateFilename = () => {
        if (curFileName.trim()) {
            onCurFileNameChange(tempFileName); // TODO
            setOpenModalFilename(false);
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

            {/* Modal for joining the session */}
            <Dialog open={openModal} onClose={() => setOpenModal(false)}>
                <DialogTitle>Join Session</DialogTitle>
                <DialogContent>
                    <TextField
                        label="Session ID"
                        fullWidth
                        value={sessionId}
                        onChange={(e) => setSessionId(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenModal(false)} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleJoin} color="primary">
                        Join Session
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openModalFilename} onClose={() => setOpenModalFilename(false)}>
                <DialogTitle>Set Filename</DialogTitle>
                <DialogContent>
                    <TextField
                        label="FileName"
                        fullWidth
                        // tempFileName is our local input
                        value={tempFileName}
                        // As the user types, update our local state
                        onChange={(e) => setTempFileName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenModalFilename(false)} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleUpdateFilename} color="primary">
                        Jump to this File
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default MenuBar;
