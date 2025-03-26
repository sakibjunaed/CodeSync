import React, { useState, useEffect, useRef } from 'react';
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../Firebase/firebase"; 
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
  const { sessionID } = useParams(); // Get sessionID from URL
  const [editorContent, setEditorContent] = useState('// Start coding here!');
  const [serverAddress, setServerAddress] = useState('34.55.101.252');
  const [unsubscribe, setUnsubscribe] = useState(null);
  const debounceTimerRef = useRef(null); // <-- Use useRef for debounce timer

  const handleJoinSession = async (sessionId) => {
    const sessionRef = doc(db, "sessions", sessionId);
    const sessionSnap = await getDoc(sessionRef);

    if (!sessionSnap.exists()) {
      await setDoc(sessionRef, {
        code: '// Start coding here!',
      });
    } else {
      const sessionData = sessionSnap.data();
      setEditorContent(sessionData.code);
    }

    const unsubscribe = onSnapshot(sessionRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setEditorContent(data.code);
      }
    });

    setUnsubscribe(() => unsubscribe);
  };

  // Join session when the sessionID changes
  useEffect(() => {
    if (sessionID) {
      handleJoinSession(sessionID);
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [sessionID]);

  const saveChanges = async (value) => {
    if (sessionID) {
      const sessionRef = doc(db, "sessions", sessionID);
      await updateDoc(sessionRef, { code: value });
    }

    sendTextToServer(value, "NewUser.txt", serverAddress);
  };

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

  const handleEditorChange = (value) => {
    setEditorContent(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      saveChanges(value);
    }, 100);
  };

  const handleServerAddressChange = (newAddress) => {
    setServerAddress(newAddress);
  };

  return (
    <div className="editor">
      <div className="file-explorer">
        <FileExplorer />
      </div>
      
      <div className="editor-container">
        <MenuBar onJoinSession={handleJoinSession} />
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
