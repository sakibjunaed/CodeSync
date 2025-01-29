import React, { Component } from 'react';
import Editor from '@monaco-editor/react';
import { Menu, MenuItem, MenuButton } from '@szhsin/react-menu';
import '@szhsin/react-menu/dist/index.css';
import '@szhsin/react-menu/dist/transitions/zoom.css';
import MenuBar from './MenuBar';
import Chatbox from './Chatbox';
import VideoChat from './VideoChat'
import { Terminal } from 'xterm';
import TerminalComponent from './terminal.js';
import FileExplorer from './FileExplorer.jsx';
import { saveFile, loadFile } from "./../Util/FileOperation.js";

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

    handleEditorDidMount(editor, monaco) {
        // Syncing for every character change, this is very excessive
        editor.onDidChangeModelContent(() => {
            console.log("Changed:", editor.getValue());
            sendTextToServer(editor.getValue(), "NewUser.txt");
        });
    }

    render() {
        return (
        <div style={styles.container}>
            <div className="file-explorer">
                <FileExplorer />
            </div>
            <div style={styles.editorContainer}>
                <MenuBar /> 
                <Editor
                    height="50vh"
                    defaultLanguage="python"
                    defaultValue="// some comment"
                    onMount={this.handleEditorDidMount}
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