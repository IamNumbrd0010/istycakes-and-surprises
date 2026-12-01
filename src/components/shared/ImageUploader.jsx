import React, { useRef, useState } from 'react';
import { Upload, Link as LinkIcon, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { getCloudinaryConfig, uploadImageToCloudinary } from '../../services/uploadService.js';

export function ImageUploader({
  value = '',
  onChange,
  subFolder = 'general',
  label = 'Upload Image',
  compact = false,
}) {
  const { storeConfig } = useStore();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [showUrlBox, setShowUrlBox] = useState(false);

  const cloudStatus = getCloudinaryConfig(storeConfig);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const result = await uploadImageToCloudinary(file, storeConfig, subFolder);
      onChange?.(result.url, result);
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlApply = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('/src/assets/')) {
      setError('Image URL must start with https:// or /src/assets/.');
      return;
    }
    setError('');
    onChange?.(trimmed, { url: trimmed, source: 'url' });
    setUrlInput('');
    setShowUrlBox(false);
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-semibold text-slate-700">{label}</label>}

      <div className={`flex ${compact ? 'items-center gap-2' : 'flex-col sm:flex-row sm:items-center gap-3'}`}>
        <label
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed text-xs font-semibold cursor-pointer transition-colors ${
            cloudStatus.isConfigured
              ? 'border-[#944552]/50 bg-[#FFF8F7] text-[#944552] hover:bg-[#fdf2f4]'
              : 'border-amber-300 bg-amber-50/70 text-amber-800 hover:bg-amber-50'
          }`}
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload via Cloudinary'}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={() => setShowUrlBox((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Paste Image URL</span>
        </button>
      </div>

      {!cloudStatus.isConfigured && (
        <p className="text-[11px] text-amber-700 flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            Cloudinary preset not set yet. Configure Cloud Name &amp; Unsigned Upload Preset in General Settings or <code>.env</code>, or paste an HTTPS URL.
          </span>
        </p>
      )}

      {showUrlBox && (
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#944552]"
          />
          <button
            type="button"
            onClick={handleUrlApply}
            className="px-3 py-1.5 text-xs font-semibold bg-[#944552] text-white rounded-lg hover:bg-[#7a2e3b]"
          >
            Use URL
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {value && !compact && (
        <div className="flex items-center gap-2 text-[11px] text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate max-w-xs">{value}</span>
        </div>
      )}
    </div>
  );
}
