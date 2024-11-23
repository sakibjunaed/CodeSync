import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import './TerminalComponent.css'; // Import custom CSS

const TerminalComponent = () => {
  const terminalRef = useRef(null);

  useEffect(() => {
    const terminal = new Terminal({
      fontSize: 14,
      fontFamily: 'Consolas, Courier New, monospace',
    });

    const initializeTerminal = () => {
      if (terminalRef.current) {
        terminal.open(terminalRef.current);
        terminal.write('Welcome to the terminal!\r\n');

        let inputBuffer = '';

        terminal.onData(data => {
          if (data === '\r') { // Enter key pressed
            terminal.write(`\r\n<Forward this to Backend>: ${inputBuffer}\r\n`);
            inputBuffer = ''; // Clear buffer after output
          } else if (data === '\u007F') { // Handle Backspace
            if (inputBuffer.length > 0) {
              inputBuffer = inputBuffer.slice(0, -1);
              terminal.write('\b \b'); // Erase last character visually
            }
          } else {
            inputBuffer += data; // Add data to buffer
            terminal.write(data); // Echo typed character
          }
        });
      }
    };

    // Wait for DOM to ensure dimensions
    const resizeObserver = new ResizeObserver(() => {
      if (terminalRef.current && terminalRef.current.clientHeight > 0) {
        initializeTerminal();
        resizeObserver.disconnect(); // Only initialize once
      }
    });

    resizeObserver.observe(terminalRef.current);

    return () => {
      resizeObserver.disconnect();
      terminal.dispose();
    };
  }, []);

  return <div ref={terminalRef} className="terminal-container"></div>;
};

export default TerminalComponent;
