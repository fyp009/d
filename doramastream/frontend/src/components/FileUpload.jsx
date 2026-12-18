import { useState } from 'react';
import { adminApi } from '../api/index.js';
import { errorMessage } from '../api/client.js';

export default function FileUpload({ label, accept, onDone }) {
  const [status, setStatus] = useState('');

  const pick = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setStatus('Uploading…');
    try {
      const { url } = await adminApi.upload(file, (p) => setStatus(`Uploading… ${p}%`));
      onDone(url);
      setStatus('Uploaded. Press the save button to keep it.');
    } catch (err) { setStatus(errorMessage(err)); }
    input.value = '';
  };

  return (
    <label className="span-3">{label}
      <input type="file" accept={accept} onChange={pick} />
      {status && <span className="muted small">{status}</span>}
    </label>
  );
}
