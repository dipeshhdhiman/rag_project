import React, { useState } from 'react';
import axios from '../api/axiosInstance';

const ChatBox = () => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuery = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    try {
      const res = await axios.post('/chat', {
        question,
        model: 'gpt-3.5-turbo',
        session_id: "", // optional
      });
      console.log("AI response:", res.data.answer);
      setResponse(res.data.answer);
    } catch (err) {
      console.error("Error processing query:", err);
      setResponse("Error processing query.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-box">
      <h3>Chat with AI</h3>
      <div className="chat-input">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          onKeyDown={(e) => e.key === 'Enter' && sendQuery()}
        />
        <button onClick={sendQuery} disabled={loading || !question.trim()}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
      {response && (
        <div className="chat-response">
          <h4>Response:</h4>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
};

export default ChatBox;
