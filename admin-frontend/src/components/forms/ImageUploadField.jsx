import React from 'react';
import { ImagePlus, X } from 'lucide-react';

/**
 * Supports either pasting a hosted image URL or selecting a local image preview.
 * In production, wire file uploads to your Express/S3/Cloudinary upload endpoint.
 */
export function ImageUploadField({ label = 'Image URL or Upload Preview', value, onChange }) {
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5 text-xs">
      <span className="font-semibold text-[#26332A]">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or upload a local file"
          className="hm-input flex-1 min-w-[200px]"
        />
        <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4be] bg-[#FFF8E8] px-3 py-2 text-xs font-semibold text-[#155B35] hover:bg-[#f5ebd2] cursor-pointer">
          <ImagePlus className="h-4 w-4" />
          <span>Choose File</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {value && (
        <img
          src={value}
          alt="Preview"
          className="mt-2 h-24 w-36 rounded-xl border border-[#e7e0cf] object-cover"
        />
      )}
    </div>
  );
}
