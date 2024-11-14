// this maybe difficult to do when we are hosting multiuser sections, maybe need to swap to some other module 
import React, { useEffect, useRef, useState } from 'react';

const VideoChat = () => {
    const localVideoRef = useRef(null);

    useEffect(() => {
        const startVideo = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error("Error accessing media devices.", error);
        }
        };

        startVideo();
    }, []);

    return (
        <div style={styles.container}>
            <video ref={localVideoRef} autoPlay playsInline style={styles.video} />
        </div>
    );
};

const styles = {
    container: {
        position: 'fixed',
        bottom: '10px',
        right: '10px',
        width: '300px', 
        height: '200px', 
        backgroundColor: '#000',
        borderRadius: '8px',
        overflow: 'hidden',
        zIndex: 1000, 
    },
    video: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
};

export default VideoChat;