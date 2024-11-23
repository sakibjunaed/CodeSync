import React, { useState } from 'react';
import { TextField, Button, List, ListItem, ListItemText, Paper } from '@mui/material';
import './Chatbox.css'; // Import the CSS file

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
        <Paper className="chatbox-container">
            <List className="message-list">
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
                className="message-input"
            />
            <Button variant="contained" color="primary" onClick={handleSendMessage} className="send-button">
                Send
            </Button>
        </Paper>
    );
};

export default Chatbox;
