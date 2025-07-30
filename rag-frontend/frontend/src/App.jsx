import React, { useState } from 'react';
import './App.css';
import ChatWindow from './components/ChatWindow';
import DocumentList from './components/DocumentList';
import DocumentUpload from './components/DocumentUpload';
import ModelSelect from './components/model_select';

function App() {
  const [selectedModel, setSelectedModel] = useState('gpt-3.5-turbo');
  const [documents, setDocuments] = useState([]);

  const fetchDocuments = async () => {
    try {
      const res = await import('./api/axiosInstance').then(m => m.default.get('/list-docs'));
      setDocuments(res.data || []);
    } catch (err) {
      setDocuments([]);
    }
  };

  // Fetch documents on mount
  React.useEffect(() => {
    fetchDocuments();
  }, []);

  return (
    <div className="App">
      <div className="sidebar">
        <h1>Langchain RAG Chatbot</h1>
        <div style={{ marginBottom: 16 }}>
          <label className="model-label">Model</label>
          <ModelSelect value={selectedModel} onChange={setSelectedModel} />
        </div>
        <div>
          <DocumentUpload fetchDocuments={fetchDocuments} />
        </div>
        <div>
          <h3>Uploaded Documents</h3>
          <DocumentList documents={documents} fetchDocuments={fetchDocuments} />
        </div>
      </div>
      <div className="main">
        <ChatWindow model={selectedModel} />
      </div>
    </div>
  );
}

export default App;