import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import './TerminalComponent.css'; // Import custom CSS

const TerminalComponent = () => {
  	const terminalRef = useRef(null);

  	useEffect(() => {
		const terminal = new Terminal({ 
			fontSize: 14,
			fontFamily: 'Consolas, Courier New, monospace'
		});
		terminal.open(terminalRef.current);

		// Write initial message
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

		return () => {
			// Dispose of the terminal instance on component unmount
			terminal.dispose();
		};
	}, []);

	return <div ref={terminalRef} className="terminal-container"></div>;
};

export default TerminalComponent;
