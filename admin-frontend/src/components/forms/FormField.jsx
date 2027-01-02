import React from 'react';

export function FormField({ label, error, hint, required, className = '', children }) {
  return (
    <label className={`block space-y-1 text-xs ${className}`}>
      {label && (
        <span className="font-semibold text-[#26332A]">
          {label} {required && <span className="text-rose-600">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="block text-[10px] text-[#5c6b60]">{hint}</span>}
      {error && <span className="block text-[11px] font-medium text-rose-600">{error}</span>}
    </label>
  );
}
