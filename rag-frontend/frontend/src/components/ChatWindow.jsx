import React, { useState } from 'react';
import axios from '../api/axiosInstance';
import MessageBubble from './MessageBubble';

const ChatWindow = ({ model }) => {
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hello! How can I assist you today?' },
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = {type: 'user', text: input};
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await axios.post('/chat', {
        question: input,
        model: model,
        session_id: "",
      });

      const botMsg = { type: 'bot', text: res.data.answer };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      setMessages((prev) => [...prev, { type: 'bot', text: 'Error processing query.' }]);
    }

    setInput('');
  };

  return (
    <div className="main">
      <div className="chat-header"></div>
      <div className="chat-box">
        {messages.map((msg, i) => (
          <MessageBubble key={i} type={msg.type} text={msg.text} />
        ))}
      </div>
      <div className="input-box">
        <input
          placeholder="Type your query..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default ChatWindow;
