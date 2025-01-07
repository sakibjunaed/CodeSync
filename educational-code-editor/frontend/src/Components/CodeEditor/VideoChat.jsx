import React, { useEffect, useRef } from 'react';
import './VideoChat.css'; // Import the CSS file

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
        <div className="video-chat-container">
            <video ref={localVideoRef} autoPlay playsInline className="video-chat-video" />
        </div>
    );
};

export default VideoChat;
