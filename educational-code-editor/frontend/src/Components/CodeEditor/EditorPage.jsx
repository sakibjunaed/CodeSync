import React, { Component } from 'react';
import { io } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';
import TerminalComponent from './TerminalComponent';
import FileExplorer from './FileExplorer';
import './EditorPage.css'; // Import the CSS file

const socket = io('http://localhost:3000'); // Backend URL

class EditorPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sessionId: '', // Holds the session ID for collaboration
      editorContent: '// Start coding here!', // Initial editor content
    };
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

  handleJoinSession = (sessionId) => {
    this.setState({ sessionId });
    socket.emit('joinSession', sessionId); // Notify server of the session
  };

  handleEditorDidMount = (editor) => {
    this.editor = editor;
  };

  handleEditorChange = (value) => {
    this.setState({ editorContent: value });

    // Emit changes to the server if a session is joined
    if (this.state.sessionId) {
      socket.emit('editorChange', {
        sessionId: this.state.sessionId,
        content: value,
      });
    }
  };

  render() {
    const { editorContent } = this.state;

    return (
      <div className="editor">
        <div className="file-explorer">
          <FileExplorer />
        </div>
        <div className="editor-container">
          <MenuBar onJoinSession={this.handleJoinSession} />
          <Editor
            height="100%"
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

export default EditorPage;
