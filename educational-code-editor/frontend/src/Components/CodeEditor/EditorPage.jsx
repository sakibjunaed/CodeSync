import React, { Component } from 'react';
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../Firebase/firebase"; 
import Editor from '@monaco-editor/react';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';
import TerminalComponent from './TerminalComponent';
import FileExplorer from './FileExplorer';

import './EditorPage.css';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';

class EditorPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sessionId: '', 
      editorContent: '// Start coding here!',
      serverAddress: '34.55.101.252', 
      curFileName: 'NewUser.py', 
    };
    this.unsubscribe = null;
  }
  
  handleJoinSession = async (sessionId) => {
    this.setState({ sessionId });

    const sessionRef = doc(db, "sessions", sessionId);
    const sessionSnap = await getDoc(sessionRef);
    if (!sessionSnap.exists()) {
      await setDoc(sessionRef, {
        code: '// Start coding here!',
      });
    } else {
      const sessionData = sessionSnap.data();
      this.setState({ editorContent: sessionData.code });
    }

    this.unsubscribe = onSnapshot(sessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        this.setState({ editorContent: data.code });
      }
    });
  };

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  sendTextToServer = async (text, filename, serverAddr) => {
    try {
      const response = await fetch(`http://${serverAddr}:5031/write-file`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename }),
      });
      if (response.ok) {
        console.log(('File written successfully!'));
      } else {
        alert('Failed to write file');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to server');
    }
  };

  saveChanges = async (value) => {
    const { sessionId, serverAddress, curFileName } = this.state;
    if (sessionId) {
      const sessionRef = doc(db, "sessions", sessionId);
      await updateDoc(sessionRef, { code: value });
    }

    this.sendTextToServer(value, curFileName, serverAddress);
  };

  handleEditorChange = (value) => {
    this.setState({ editorContent: value });

    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = setTimeout(() => {
      this.saveChanges(value);
    }, 5000);
  };

  handleServerAddressChange = (newAddress) => {
    this.setState({ serverAddress: newAddress });
  };

  handleCurFileNameChange = (newName) => {
    this.setState({ curFileName: newName });
  };

  render() {
    const { editorContent, serverAddress } = this.state;

    return (
      <div className="editor">
        <div className="file-explorer">
          <FileExplorer />
        </div>
        
        <div className="editor-container">
          <MenuBar 
            onJoinSession={this.handleJoinSession}
            onCurFileNameChange={this.handleCurFileNameChange}
            curFileName={this.state.curFileName}
          />
          <Editor
            height="100%"
            defaultLanguage="python"
            value={editorContent}
            onChange={this.handleEditorChange}
            theme="vs-dark"
          />
          
          <TerminalComponent
            serverAddress={serverAddress}
            onServerAddressChange={this.handleServerAddressChange}
          />
        </div>

        <Chatbox />
        <VideoChat />
      </div>
    );
  }
}

export default EditorPage;