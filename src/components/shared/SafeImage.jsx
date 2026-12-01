import React, { useState } from 'react';
import { Cake } from 'lucide-react';

export function SafeImage({ src, alt, className = '', fallbackTitle = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#fdf2f4] to-[#ffe9e6] text-[#944552] p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'Bakery creation'}
      >
        <Cake className="w-8 h-8 opacity-60 mb-1.5" />
        {fallbackTitle && <span className="text-xs font-medium opacity-80 line-clamp-2">{fallbackTitle}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || fallbackTitle || 'IstyCakes creation'}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
