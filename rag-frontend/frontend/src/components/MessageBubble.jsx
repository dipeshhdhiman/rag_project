import React from 'react';

const MessageBubble = ({ type, text }) => {
  return <div className={`message ${type}`}>{text}</div>;
};

export default MessageBubble;
