import React, { useState } from 'react';
import axios from '../api/axiosInstance';

const DocumentList = ({ documents, fetchDocuments }) => {
  const [selectedDoc, setSelectedDoc] = useState('');

  const handleDelete = async () => {
    if (!selectedDoc) return;
    await axios.post('/delete-doc', { file_id: selectedDoc });
    setSelectedDoc('');
    fetchDocuments();
  };

  return (
    <div className="document-delete-dropdown">
      <select
        value={selectedDoc}
        onChange={e => setSelectedDoc(e.target.value)}
        style={{ width: '100%', marginBottom: 8 }}
      >
        <option value="">Select a document</option>
        {documents.map((doc, i) => (
          <option key={i} value={typeof doc === 'object' ? doc.id : doc}>
            {typeof doc === 'object' ? doc.filename : doc}
          </option>
        ))}
      </select>
      <button onClick={handleDelete} disabled={!selectedDoc} style={{ width: '100%' }}>
        Delete Selected Document
      </button>
    </div>
  );
};

export default DocumentList;