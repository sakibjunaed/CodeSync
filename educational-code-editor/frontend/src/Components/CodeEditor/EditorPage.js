import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import { io } from 'socket.io-client';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';
import TerminalComponent from './terminal.js';
import FileExplorer from './fileExplorer.js';

const socket = io('http://localhost:3000'); // Backend URL

class EditorPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sessionId: '', // Holds the session ID for collaboration
            editorContent: '// Start coding here!' // Initial editor content
        };

        this.handleJoinSession = this.handleJoinSession.bind(this);
        this.handleEditorChange = this.handleEditorChange.bind(this);
    }

    componentDidMount() {
        // Listen for editor updates from the server
        socket.on('editorUpdate', (content) => {
            this.setState({ editorContent: content });
        });
    }

    componentWillUnmount() {
        // Cleanup socket listeners when the component unmounts
        socket.off('editorUpdate');
    }

    handleJoinSession(sessionId) {
        this.setState({ sessionId });
        socket.emit('joinSession', sessionId); // Notify server of the session
    }

    handleEditorDidMount = (editor) => {
        this.editor = editor;
    };

    handleEditorChange(value) {
        this.setState({ editorContent: value });

        // Emit changes to the server if a session is joined
        if (this.state.sessionId) {
            socket.emit('editorChange', { sessionId: this.state.sessionId, content: value });
        }
    }

    render() {
        const { editorContent } = this.state;

        return (
            <div style={styles.container}>
                <div className="file-explorer">
                    <FileExplorer />
                </div>
                <div style={styles.editorContainer}>
                    <MenuBar onJoinSession={this.handleJoinSession} /> 
                    <Editor
                        height="50vh"
                        defaultLanguage="python"
                        value={editorContent}
                        onMount={this.handleEditorDidMount}
                        onChange={this.handleEditorChange}
                        theme="vs-dark"
                    />
                    <TerminalComponent />
                </div>
                <Chatbox />
                <VideoChat />
            </div>
        );
    }
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: "row",
        height: '100vh',
    },
    editorContainer: {
        flex: 1,
        flexDirection: 'column',
        overflow: 'hidden',
    },
};

export default EditorPage;
