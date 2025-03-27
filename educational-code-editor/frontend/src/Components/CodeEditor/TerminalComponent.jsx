import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const TerminalComponent = ({ serverAddress, onServerAddressChange }) => {
  const terminalRef = useRef(null);
  const terminalInstance = useRef(null);
  const fitAddon = useRef(new FitAddon());

  useEffect(() => {
    if (!terminalRef.current) return; // Ensure terminalRef is valid

    const terminal = new Terminal({
      cursorBlink: true,
      scrollback: 1000,
      theme: {
        background: '#1e1e1e',
        foreground: '#ffffff',
      },
    });

    terminalInstance.current = terminal;
    terminal.loadAddon(fitAddon.current);
    terminal.open(terminalRef.current);

    const fitTerminalSafely = () => {
      if (document.visibilityState === 'visible' && fitAddon.current) {
        try {
          fitAddon.current.fit();
        } catch (error) {
          console.error('Error fitting terminal:', error);
        }
      }
    };

    // Ensure terminal resizes correctly after rendering
    setTimeout(fitTerminalSafely, 100);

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
            writePrompt();
          })
          .catch((err) => {
            terminal.write(`\r\nError: ${err.message}\r\n`);
            writePrompt();
          });

        inputBuffer = ''; // Reset input buffer
      } else if (data === '\u007F') { // Handle backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\b \b');
        }
      } else {
        inputBuffer += data;
        terminal.write(data);
      }
    });

    function writePrompt() {
      terminal.write('\r\n> ');
    }

    // Resize terminal **only when the tab is active**
    const handleResize = () => fitTerminalSafely();
    document.addEventListener('visibilitychange', fitTerminalSafely);
    window.addEventListener('resize', fitTerminalSafely);

    return () => {
      document.removeEventListener('visibilitychange', fitTerminalSafely);
      window.removeEventListener('resize', fitTerminalSafely);
      
      setTimeout(() => {
        terminal.dispose();
        terminalInstance.current = null;
      }, 100)

    };
  }, [serverAddress]);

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
