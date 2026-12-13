import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import adapter from 'webrtc-adapter';

const LiveChat = ({ roomId }) => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.emit('join-room', roomId, currentUser._id);

    newSocket.on('receive-message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => newSocket.disconnect();
  }, [roomId, currentUser._id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    socket.emit('send-message', roomId, message);
    setMessage('');
  };

  return (
    <div>
      <div className="messages">
        {messages.map((message, index) => (
          <div key={index}>{message}</div>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default LiveChat;