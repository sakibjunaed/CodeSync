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
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      fontSize: 14,
      letterSpacing: 0.5,
      theme: {
        background: '#1e1e1e',
        foreground: '#ffffff',
      },
      allowProposedApi: true,
    });

    terminal.loadAddon(fitAddon);
    terminal.open(terminalRef.current);
    
    // Fit terminal after initial render
    const timeout = setTimeout(() => {
      fitAddon.fit();
      terminal.focus();
    }, 10);

    const writePrompt = (term) => {
      term.write('\r\n\x1B[32m>\x1B[0m ');
    };

    terminal.write(`Connected to server: ${serverAddress}\r\n`);
    writePrompt(terminal);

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

        inputBuffer = '';
      } else if (data === '\u007F' || data === '\x08') { // Handle both Backspace and Delete keys
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\x1B[D \x1B[D'); // Proper ANSI escape sequence for backspace
        }
      } else if (data >= String.fromCharCode(0x20) && data <= String.fromCharCode(0x7E)) {
        inputBuffer += data;
        terminal.write(data);
      }
    });

    const handleResize = () => {
      fitAddon.fit();
      terminal.scrollToBottom();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('resize', handleResize);
      terminal.dispose();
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
            padding: '5px 10px',
            borderRadius: '4px',
            border: '1px solid #444',
            backgroundColor: '#2d2d2d',
            color: '#fff',
            width: '300px',
            fontFamily: 'monospace',
          }}
        />
      </div>
      <div
        ref={terminalRef}
        style={{
          height: '500px',
          width: '100%',
          backgroundColor: '#1e1e1e',
          borderRadius: '5px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <style>{`
          .xterm-viewport { 
            width: 100% !important;
            border-radius: 5px;
            overflow: hidden !important;
          }
          .xterm-screen {
            width: 100% !important;
            padding: 10px !important;
          }
        `}</style>
      </div>
    </div>
  );
};

export default TerminalComponent;