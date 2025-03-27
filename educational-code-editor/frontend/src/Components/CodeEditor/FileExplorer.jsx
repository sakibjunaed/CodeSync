import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import './FileExplorer.css'; // Import CSS
import { runCommandSilently } from './TerminalComponent'

const FileExplorer = ({serverAddress}) => {
  const [openFolders, setOpenFolders] = useState({});
  const [files, setFiles] = useState([]);

  async function fetchFilesAndBuildTree() {
    try {
      const lines = await runCommandSilently(serverAddress, "ls");
      const lineSplitted = lines.split("\r\n");
      const lineFiltered = lineSplitted.filter(filename => filename.endsWith(".py"));

      const fileObjects = lineFiltered.map((filename, idx) => ({
        id: `file-${idx}-${filename}`,
        name: filename,
        type: 'file'
      }));

      return [
        {
          id: 'project-folder',
          name: 'Project',
          type: 'folder',
          children: fileObjects
        }
      ];
    } catch (error) {
      console.error('Error fetching files:', error);
      return [];
    }
  }

  useEffect(() => {
    let timerId;

    async function loadFiles() {
      const newFiles = await fetchFilesAndBuildTree();
      setFiles(newFiles);

      // TODO: 10 seconds refresh is very very aggressive
      timerId = setTimeout(loadFiles, 10000);
    }

    loadFiles();

    return () => {
      clearTimeout(timerId);
    };
  }, [serverAddress]);


  const toggleFolder = (folderId) => {
    console.log(`Toggling folder: ${folderId}`);
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleFileClick = (fileName) => {
    console.log(`File clicked: ${fileName}`);
    runCommandSilently(serverAddress, "ls");
  };

  const renderFiles = (files) =>
    files.map((file) => (
      <React.Fragment key={file.id}>
        {file.type === 'folder' ? (
          <>
            <ListItem className="folder-item">
              <ListItemIcon>
                <FolderIcon />
              </ListItemIcon>
              <ListItemText
                primary={file.name}
                onClick={() => toggleFolder(file.id)}
                className="folder-name"
              />
              <IconButton
                className="close-btn"
                onClick={() => console.log(`Close ${file.name}`)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
              {openFolders[file.id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </ListItem>
            <Collapse in={openFolders[file.id]} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {renderFiles(file.children)}
              </List>
            </Collapse>
          </>
        ) : (
          <ListItem className="file-item">
            <ListItemIcon>
              <InsertDriveFileIcon />
            </ListItemIcon>
            <ListItemText
              primary={file.name}
              onClick={() => handleFileClick(file.name)}
              className="file-name"
            />
            <IconButton
              className="close-btn"
              onClick={() => console.log(`Close ${file.name}`)}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </ListItem>
        )}
      </React.Fragment>
    ));

  return (
    <Box className="file-explorer">
      <List>{renderFiles(files)}</List>
    </Box>
  );
};

export default FileExplorer;
