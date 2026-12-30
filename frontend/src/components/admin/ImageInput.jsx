import React, { useId, useRef, useState } from 'react';

/**
 * Resize and encode an uploaded image file to a compact WebP Data URL
 * (preserving transparency for logos/PNGs) so it persists cleanly in MongoDB.
 */
function compressImageFile(file, maxDimension = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/webp', 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const ImageInput = ({ label = 'Image', value = '', onChange, required = false, placeholder = 'https://... or /image.png' }) => {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [processing, setProcessing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch (error) {
      console.error('Image upload error:', error);
      alert('Could not process this image. Please try another file or paste an image URL.');
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="form-group">
      <label htmlFor={`${inputId}-url`}>{label}{required ? ' *' : ''}</label>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          id={`${inputId}-url`}
          name="imageUrl"
          type="text"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          style={{ flex: 1, minWidth: '200px' }}
        />
        <input
          ref={fileInputRef}
          id={`${inputId}-file`}
          name="imageFile"
          type="file"
          accept="image/*"
          aria-label={`Upload ${label}`}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
          style={{ whiteSpace: 'nowrap' }}
        >
          {processing ? 'Processing...' : '📁 Upload Image'}
        </button>
        {value && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onChange('')}
            style={{ whiteSpace: 'nowrap' }}
          >
            ✕ Clear
          </button>
        )}
      </div>
      {value && (
        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src={value}
            alt="Preview"
            style={{
              width: '96px',
              height: '64px',
              objectFit: 'contain',
              borderRadius: '8px',
              border: '1px solid #dee2e6',
              background: '#f8f9fa',
              padding: '4px',
            }}
          />
          <span style={{ fontSize: '0.82rem', color: '#6c757d' }}>Current image preview</span>
        </div>
      )}
    </div>
  );
};

export default ImageInput;
