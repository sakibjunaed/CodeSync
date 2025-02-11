import React, { Component } from 'react';
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../Firebase/firebase"; // Import Firestore instance
import Editor from '@monaco-editor/react';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';
import TerminalComponent from './TerminalComponent';
import FileExplorer from './FileExplorer';
import './EditorPage.css';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';



const sendTextToServer = async (text, filename) => {
  try {
    const response = await fetch('http://34.55.101.252:5031/write-file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text, filename }),
    });

    if (response.ok) {
      alert('File written successfully!');
    } else {
      alert('Failed to write file');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to server');
  }
};


class EditorPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sessionId: '', // Session ID for collaboration
      editorContent: '// Start coding here!', // Initial editor content
    };
    this.unsubscribe = null; // Firestore listener cleanup
  }

  handleJoinSession = async (sessionId) => {
    this.setState({ sessionId });

    const sessionRef = doc(db, "sessions", sessionId);

    // Check if session exists
    const sessionSnap = await getDoc(sessionRef);
    if (!sessionSnap.exists()) {
      // Create session if it doesn't exist
      await setDoc(sessionRef, {
        code: '// Start coding here!',
      });
    } else {
      // Load existing content
      const sessionData = sessionSnap.data();
      this.setState({ editorContent: sessionData.code });
    }

    // Listen for changes in session data
    this.unsubscribe = onSnapshot(sessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        this.setState({ editorContent: data.code });
      }
    });
  };

  componentWillUnmount() {
    // Clean up Firestore listener
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  handleEditorChange = async (value) => {
    const { sessionId } = this.state;
    this.setState({ editorContent: value });

    if (sessionId) {
      const sessionRef = doc(db, "sessions", sessionId);
      await updateDoc(sessionRef, { code: value });
    }
  };
  
  //Merge this part with handleEditorChange
  // handleEditorDidMount(editor, monaco) {
  //   // Syncing for every character change, this is very excessive
  //   editor.onDidChangeModelContent(() => {
  //       console.log("Changed:", editor.getValue());
  //       sendTextToServer(editor.getValue(), "NewUser.txt");
  //   });
  // }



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
