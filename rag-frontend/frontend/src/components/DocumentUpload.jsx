import React, { useState } from 'react';
import axios from '../api/axiosInstance';

const DocumentUpload = ({ fetchDocuments }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const uploadDocument = async () => {
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log(res.data.message);
      setFile(null);
      // Reset the file input
      const fileInput = document.getElementById('file-input');
      if (fileInput) fileInput.value = '';
      // Refresh document list after successful upload
      if (fetchDocuments) await fetchDocuments();
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="document-upload">
      <h3>Upload Document</h3>
      <input 
        id="file-input"
        type="file" 
        onChange={(e) => setFile(e.target.files[0])} 
      />
      <button onClick={uploadDocument} disabled={!file || uploading}>
        {uploading ? 'Uploading...' : 'Upload'}
      </button>
    </div>
  );
};

export default DocumentUpload;