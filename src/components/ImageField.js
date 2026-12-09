import { useEffect, useMemo } from 'react';
import { Glyph } from './Layout';

export default function ImageField({ file, setFile, label = 'Visiting card' }) {
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="image-upload">
      {file ? (
        <div className="upload-preview">
          <img src={previewUrl} alt="Selected file preview" />
          <div>
            <strong>{file.name}</strong>
            <small>{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to upload</small>
          </div>
          <button type="button" className="text-button" onClick={() => setFile(null)}>
            Remove
          </button>
          <label className="replace-button">
            Replace
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>
      ) : (
        <label className="upload-drop">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <span className="upload-icon">
            <Glyph name="image" size={16} />
          </span>
          <strong>
            Click to upload <span>or drag and drop</span>
          </strong>
          <small>{label} · JPG, PNG or WEBP · max 5 MB</small>
        </label>
      )}
    </div>
  );
}
