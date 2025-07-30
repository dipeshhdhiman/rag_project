import React, { useEffect, useState } from 'react';
import axios from '../api/axiosInstance';

const Sidebar = () => {
  const [file, setFile] = useState(null);
  const [docs, setDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState('');

  // Fetch documents on load
  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    const res = await axios.get('/list-docs');
    setDocs(res.data || []);
  };

  const handleFileUpload = async () => {
    if (!file) return;
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      await axios.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFile(null);
      console.log('File uploaded successfully');
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      fetchDocs();
    }
  };

  const handleDelete = async () => {
    if (!selectedDoc) return;
    
    try {
      await axios.post('/delete-doc', { file_id: selectedDoc });
      setSelectedDoc('');
      console.log('Document deleted successfully');
    } catch (error) {
      console.error('Error deleting document:', error);
    } finally {
      fetchDocs(); // Always refresh the document list
    }
  };

  return (
    <div className="sidebar">

      <div className="upload-box">
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={handleFileUpload}>Upload</button>
      </div>

      <hr />
      <label>Uploaded Documents</label>
      <ul>
        {docs.map((doc, i) => (
          <li key={i}>{doc}</li>
        ))}
      </ul>

      <select onChange={(e) => setSelectedDoc(e.target.value)} value={selectedDoc}>
        <option value="">Select a document</option>
        {docs.map((doc, i) => (
          <option key={i} value={doc}>{doc}</option>
        ))}
      </select>

      <button onClick={handleDelete}>Delete Selected Document</button>
    </div>
  );
};

export default Sidebar;
