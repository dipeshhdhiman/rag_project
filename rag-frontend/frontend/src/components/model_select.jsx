import React from 'react';

const ModelSelect = ({ value, onChange }) => {
  return (
    <select className="model-select" value={value} onChange={e => onChange(e.target.value)}>
      <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
      <option value="gpt-4o-mini">GPT-4o Mini</option>
    </select>
  );
};

export default ModelSelect;
