import React, { useState, useEffect, useRef } from 'react';
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../Firebase/firebase';
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat';
import TerminalComponent from './TerminalComponent';
import FileExplorer from './FileExplorer';

import './EditorPage.css';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';

const EditorPage = () => {
  // 1) HOOKS for state
  const { sessionID } = useParams(); // from URL
  const [editorContent, setEditorContent] = useState('# Start coding here!');
  const [serverAddress, setServerAddress] = useState('34.55.101.252');
  const [curFileName, setCurFileName] = useState('NewUser.py');
  const [unsubscribe, setUnsubscribe] = useState(null);

  // We store the debounce timer in a ref so it doesn’t trigger re-renders
  const debounceTimerRef = useRef(null);

  // 2) Function to join a session
  const handleJoinSession = async (sessionId) => {
    const sessionRef = doc(db, 'sessions', sessionId);
    const sessionSnap = await getDoc(sessionRef);

    if (!sessionSnap.exists()) {
      // If session doc doesn’t exist, create it
      await setDoc(sessionRef, {
        code: '# Start coding here!',
      });
    } else {
      // Otherwise, set our local editor content to the session’s code
      const sessionData = sessionSnap.data();
      setEditorContent(sessionData.code);
    }

    // Listen for updates in real-time
    const unsub = onSnapshot(sessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setEditorContent(data.code);
      }
    });
    setUnsubscribe(() => unsub);
  };

  // 3) useEffect to handle session changes & cleanup
  useEffect(() => {
    if (sessionID) {
      handleJoinSession(sessionID);
    }
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [sessionID]); // runs whenever sessionID changes

  // 4) The function to actually *save* changes to Firestore & server
  const saveChanges = async (value) => {
    if (sessionID) {
      const sessionRef = doc(db, 'sessions', sessionID);
      await updateDoc(sessionRef, { code: value });
    }

    sendTextToServer(value, curFileName, serverAddress);
  };

  // 5) The function to write files to your server
  const sendTextToServer = async (text, filename, serverAddr) => {
    try {
      const response = await fetch(`http://${serverAddr}:5031/write-file`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename }),
      });
      if (response.ok) {
        console.log('File written successfully!');
      } else {
        alert('Failed to write file');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to server');
    }
  };

  // 6) Called whenever the user edits in Monaco Editor
  const handleEditorChange = (value) => {
    setEditorContent(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Wait 100 ms before saving to reduce rapid updates
    debounceTimerRef.current = setTimeout(() => {
      saveChanges(value);
    }, 100);
  };

  // 7) For changing the server address
  const handleServerAddressChange = (newAddress) => {
    setServerAddress(newAddress);
  };

  // 8) For changing the current filename
  const handleCurFileNameChange = (newName) => {
    setCurFileName(newName);
  };

  // 9) Render the UI
  return (
    <div className="editor">
      <div className="file-explorer">
        <FileExplorer serverAddress={serverAddress} />
      </div>

      <div className="editor-container">
        <MenuBar
          onJoinSession={handleJoinSession}
          onCurFileNameChange={handleCurFileNameChange}
          curFileName={curFileName}
        />
        <Editor
          height="100%"
          defaultLanguage="python"
          value={editorContent}
          onChange={handleEditorChange}
          theme="vs-dark"
        />
        <TerminalComponent
          serverAddress={serverAddress}
          onServerAddressChange={handleServerAddressChange}
        />
      </div>

      <Chatbox />
      <VideoChat />
    </div>
  );
};

export default EditorPage;