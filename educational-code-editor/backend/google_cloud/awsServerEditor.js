const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { exec } = require('child_process');


const app = express();
const PORT = 5031; 

// Middleware to parse JSON body
app.use(express.json());


// RESTRICT COR ORIGIN, VERY IMPORTANT
// acutally this need to be flexible when deployed in scale
app.use(cors({
  origin: [
    'http://35.225.79.127',
    'http://localhost:3000'
  ]
}));

// Endpoint to write text to a file
app.post('/write-file', (req, res) => {
  const { text, filename } = req.body;

  // Define the file path
  const filePath = path.join(__dirname, filename || 'output.txt');

  // Write text to file
  fs.writeFile(filePath, text, (err) => {
    if (err) {
      console.error('Error writing file:', err);
      return res.status(500).send('Failed to write file');
    }
    res.send('File written successfully!');
  });
});


app.post('/execute-command', (req, res) => {
  // LOOK INTO node-pty, also, right now this is not a real terminal, it's just a child process that close upon executation

  const { command } = req.body;

  // Whitelist allowed commands
  const allowedCommands = ['sudo'];
  if (allowedCommands.includes(command.split(' ')[0])) {
    return res.status(400).send('Command not allowed');
  }

  const childProcess = exec(command);

  res.setHeader('Content-Type', 'text/plain');

  childProcess.stdout.on('data', (data) => {
    const cleanData = data
      .toString()
      .replace(/\x1b\[.*?m/g, '') // Remove ANSI escape codes
      .replace(/\t/g, '    ')     // Replace tabs with spaces
      .replace(/\r?\n/g, '\r\n'); // Normalize line endings
    res.write(cleanData); // Stream cleaned output
  });

  // Stream stderr to the client
  childProcess.stderr.on('data', (data) => {
    const cleanData = data
      .toString()
      .replace(/\x1b\[.*?m/g, '')
      .replace(/\t/g, '    ')
      .replace(/\r?\n/g, '\r\n');
    res.write(`Error: ${cleanData}`); // Stream cleaned errors
  });

  // End the response when the process exits
  childProcess.on('close', (code) => {
    res.end();
  });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
});