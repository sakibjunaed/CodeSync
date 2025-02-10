import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const TerminalComponent = () => {
  const terminalRef = useRef(null);
  const fitAddon = new FitAddon();
  const [serverAddress, setServerAddress] = useState('35.225.79.127'); // Default

  useEffect(() => {
    const terminal = new Terminal({
      cursorBlink: true,
      scrollback: 1000,
      theme: {
        background: '#1e1e1e',
        foreground: '#ffffff',
      },
    });

    terminal.loadAddon(fitAddon);
    terminal.open(terminalRef.current);
    fitAddon.fit(); 

    terminal.write(`(Debug Method not secure) Connected to server: ${serverAddress}\r\n`);

    let inputBuffer = '';

    terminal.onData((data) => {
      if (data === '\r') {
        fetch(`http://${serverAddress}:5031/execute-command`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: inputBuffer }),
        })
          .then((response) => response.text())
          .then((output) => {
            terminal.write(`\r\n${output}\r\n`);
            writePrompt(terminal); // Re-display prompt after command output
          })
          .catch((err) => {
            terminal.write(`\r\nError: ${err.message}\r\n`);
            writePrompt(terminal); // Re-display prompt after error
          });
        inputBuffer = ''; // Clear buffer after output
      } else if (data === '\u007F') {
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\b \b'); // Erase last character visually
        }
      } else {
        inputBuffer += data;
        terminal.write(data);
      }
    });

    const handleResize = () => {
      fitAddon.fit();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      terminal.dispose();
    };
  }, [serverAddress]); // Re-run effect if serverAddress changes

  const writePrompt = (terminal) => {
    terminal.write('\r\n> ');
  };

  const handleServerChange = (event) => {
    setServerAddress(event.target.value); // Update server address
  };

  return (
    <div>
      <div
        style={{
          marginBottom: '10px',
        }}
      >
        <label htmlFor="server-address">Server Address: </label>
        <input
          id="server-address"
          type="text"
          value={serverAddress}
          onChange={handleServerChange}
          style={{
            padding: '5px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            backgroundColor: '#1e1e1e',
            color: '#ffffff',
          }}
        />
      </div>
      <div
        ref={terminalRef}
        style={{
          height: '400px',
          width: '100%',
          padding: '10px',
          backgroundColor: '#1e1e1e',
          borderRadius: '5px',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
        }}
      ></div>
    </div>
  );
};

export default TerminalComponent;