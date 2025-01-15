import React, { createContext, useState, useContext } from 'react';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
    const [userEmail, setUserEmail] = useState(null);  // Initialize state to store email

    const setEmail = (email) => {
        setUserEmail(email);  // Set email
    };

    return (
        <UserContext.Provider value={{ userEmail, setEmail }}>
            {children}
        </UserContext.Provider>
    );
};
