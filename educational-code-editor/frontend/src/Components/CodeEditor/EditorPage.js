import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';

const socket = io('http://localhost:3000'); // Backend URL

const EditorPage = () => {
    const [sessionId, setSessionId] = useState('');
    const [editorContent, setEditorContent] = useState('// Start coding here!');

    useEffect(() => {
        if (sessionId) {
            socket.emit('joinSession', sessionId);

            // Receive updates from the session
            socket.on('editorUpdate', (content) => {
                setEditorContent(content);
            });
        }

        return () => {
            socket.off('editorUpdate');
        };
    }, [sessionId]);

    const handleEditorChange = (value) => {
        setEditorContent(value);
        if (sessionId) {
            socket.emit('editorChange', { sessionId, content: value });
        }
    };

    const joinSession = (newSessionId) => {
        setSessionId(newSessionId);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            <MenuBar onJoinSession={joinSession} />
            <div style={{ flex: 1, display: 'flex' }}>
                <Editor
                    height="90vh"
                    defaultLanguage="javascript"
                    value={editorContent}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                />
                <Chatbox />
            </div>
            <VideoChat />
        </div>
    );
};

export default EditorPage;
