import React, { useState } from 'react';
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

const FileExplorer = () => {
  const [openFolders, setOpenFolders] = useState({});

  const files = [
    {
      id: 'project-folder',
      name: 'Project',
      type: 'folder',
      children: [
        { id: 'index-file', name: 'index.js', type: 'file' },
        { id: 'app-file', name: 'App.js', type: 'file' },
        { id: 'styles-file', name: 'styles.css', type: 'file' },
      ],
    },
  ];

  const toggleFolder = (folderId) => {
    console.log(`Toggling folder: ${folderId}`);
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleFileClick = (fileName) => {
    console.log(`File clicked: ${fileName}`);
  };

  const renderFiles = (files) =>
    files.map((file) => (
      <React.Fragment key={file.id}>
        {file.type === 'folder' ? (
          <>
            <ListItem>
              <ListItemIcon>
                <FolderIcon />
              </ListItemIcon>
              <ListItemText
                primary={file.name}
                onClick={() => toggleFolder(file.id)}
              />
              <IconButton onClick={() => console.log(`Close ${file.name}`)}>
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
          <ListItem>
            <ListItemIcon>
              <InsertDriveFileIcon />
            </ListItemIcon>
            <ListItemText
              primary={file.name}
              onClick={() => handleFileClick(file.name)}
            />
            <IconButton onClick={() => console.log(`Close ${file.name}`)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </ListItem>
        )}
      </React.Fragment>
    ));

  return (
    <Box
      sx={{
        width: 250,
        bgcolor: 'background.paper',
        height: '100vh',
        overflowY: 'auto',
        borderRight: '1px solid #ddd',
      }}
    >
      <List>{renderFiles(files)}</List>
    </Box>
  );
};

export default FileExplorer;