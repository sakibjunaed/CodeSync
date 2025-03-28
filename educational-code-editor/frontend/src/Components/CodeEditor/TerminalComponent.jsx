import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export async function runCommandSilently(serverAddress, command) {
  try {
    const response = await fetch(`http://${serverAddress}:5031/execute-command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command }),
    });
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    const output = await response.text();
    return output;
  } catch (error) {
    console.error('Error executing command:', error);
    throw error; // or return an empty string
  }
}

const TerminalComponent = ({ serverAddress, onServerAddressChange }) => {
  const terminalRef = useRef(null);
  const terminalInstance = useRef(null);
  const fitAddon = useRef(new FitAddon());

  useEffect(() => {
    if (!terminalRef.current) return; // Ensure terminalRef is valid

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
      } else if (data === '\u007F' || data === '\x08') {
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          terminal.write('\x1B[D \x1B[D');
        }
      } else if (data >= String.fromCharCode(0x20) && data <= String.fromCharCode(0x7E)) {
        inputBuffer += data;
        terminal.write(data);
      }
    });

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
          height: '210px',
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
