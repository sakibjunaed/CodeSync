import React, { useEffect, useRef, memo } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';


const TerminalComponent = ({ serverAddress, onServerAddressChange }) => {
  const terminalRef = useRef(null);
  const fitAddon = new FitAddon();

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

    terminal.write(`(Debug) Connected to server: ${serverAddress}\r\n`);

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
            writePrompt(terminal);
          })
          .catch((err) => {
            terminal.write(`\r\nError: ${err.message}\r\n`);
            writePrompt(terminal);
          });

        // Reset input buffer
        inputBuffer = '';
      } else if (data === '\u007F') {
        // Handle Backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\b \b');
        }
      } else {
        inputBuffer += data;
        terminal.write(data);
      }
    });

    function writePrompt(term) {
      term.write('\r\n> ');
    }

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      setTimeout(() => terminal.dispose(), 100);
      //terminal.dispose();
    };
  }, [serverAddress, fitAddon]);

  const handleServerChange = (event) => {
    onServerAddressChange(event.target.value); 
  };

  return (
    <div>
      <div style={{ marginBottom: '10px' }}>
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
      />
    </div>
  );
};

export default TerminalComponent;