import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadApi } from '../../services/api';

export default function ImageUploader({
  label = 'Upload Image',
  multiple = false,
  value,
  onChange
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const urls = multiple ? (Array.isArray(value) ? value : []) : value ? [value] : [];

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      if (multiple) {
        const res = await uploadApi.uploadMultiple(files);
        onChange([...urls, ...(res.urls || [])]);
      } else {
        const res = await uploadApi.uploadSingle(files[0]);
        onChange(res.url || '');
      }
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = (targetUrl) => {
    if (multiple) {
      onChange(urls.filter((u) => u !== targetUrl));
    } else {
      onChange('');
    }
  };

  return (
    <div className="uploader-box">
      <div className="uploader-drop">
        <span>{uploading ? 'Uploading image securely...' : label}</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={14} />
          <span>{multiple ? 'Add Images' : 'Choose Image'}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          hidden
          onChange={handleFileChange}
        />
      </div>

      {error && <div className="form-feedback error">{error}</div>}

      {urls.length > 0 && (
        <div className="uploader-preview-grid">
          {urls.map((url) => (
            <div key={url} className="uploader-preview-item">
              <img src={url} alt="Uploaded preview" />
              <button
                type="button"
                className="uploader-remove-btn"
                title="Remove image"
                onClick={() => handleRemove(url)}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
