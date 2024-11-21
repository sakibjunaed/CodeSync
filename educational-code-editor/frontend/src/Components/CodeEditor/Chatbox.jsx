import React, { useState } from 'react';
import { TextField, Button, List, ListItem, ListItemText, Paper } from '@mui/material';

const Chatbox = () => {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const username = 'test_User';

    const handleSendMessage = () => {
        if (message.trim()) {
            setMessages([...messages, `${username}: ${message}`]);
            setMessage('');
        }
    };

    return (
        <Paper style={{ padding: '10px', maxWidth: '300px', margin: 'auto', overflowY: 'auto' }}>
            <List style={{ maxHeight: '80%', overflowY: 'auto' }}>
                {messages.map((msg, index) => (
                    <ListItem key={index}>
                        <ListItemText primary={msg} />
                    </ListItem>
                ))}
            </List>
            <TextField
                fullWidth
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message"
                variant="outlined"
                style={{ marginTop: '10px' }}
            />
            <Button variant="contained" color="primary" onClick={handleSendMessage} style={{ marginTop: '10px' }}>
                Send
            </Button>
        </Paper>
    );
};

const styles = {
    inputContainer: {
        position: 'absolute',
        bottom: '10px',
        left: '10px',
        right: '10px',
        display: 'flex',
        gap: '10px',
    },
};

export default Chatbox;
