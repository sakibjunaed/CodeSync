import React from 'react';
import { Menu, MenuItem, MenuButton } from '@szhsin/react-menu';

const MenuButtonComponent = ({ label, items }) => (
    <Menu 
        menuButton={
            <MenuButton 
                style={{
                    border: 'none',
                    color: '#333',
                    background: 'transparent',
                    cursor: 'pointer',
                    fontSize: '20px'
                }}
            >
                {label}
            </MenuButton>
        } 
        transition
    >
    {items.map((item, index) => (
        <MenuItem key={index} onClick={() => {
            console.log(`${item.label} clicked`); // Debug log
            item.onClick();
            
        }}>
            {item.label}
        </MenuItem>
    ))}
    </Menu>
);

export default MenuButtonComponent;