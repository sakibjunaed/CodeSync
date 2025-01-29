import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const TerminalComponent = () => {
  const terminalRef = useRef(null);
  const fitAddon = new FitAddon();

  useEffect(() => {
    const terminal = new Terminal({
      cursorBlink: true, // Enable blinking cursor
      scrollback: 1000, // Enable scrollback
      theme: {
        background: '#1e1e1e', // Dark background
        foreground: '#ffffff', // White text
      },
    });

    terminal.loadAddon(fitAddon);
    terminal.open(terminalRef.current);
    fitAddon.fit(); // Fit the terminal to the container

    // Write initial message
    terminal.write('Welcome to the terminal!\r\n');

    let inputBuffer = '';

    terminal.onData((data) => {
      if (data === '\r') {
        // Enter key pressed
        fetch('http://35.225.79.127:5031/execute-command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: inputBuffer }),
        })
          .then((response) => response.text())
          .then((output) => terminal.write(`\r\n${output}\r\n`))
          .catch((err) => terminal.write(`\r\nError: ${err.message}\r\n`));
        inputBuffer = ''; // Clear buffer after output
      } else if (data === '\u007F') {
        // Handle Backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\b \b'); // Erase last character visually
        }
      } else {
        inputBuffer += data; // Add data to buffer
        terminal.write(data); // Echo typed character
      }
    });

    // Handle window resizing
    const handleResize = () => {
      fitAddon.fit();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      // Cleanup
      window.removeEventListener('resize', handleResize);
      terminal.dispose();
    };
  }, []);

  return (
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
  );
};

export default TerminalComponent;