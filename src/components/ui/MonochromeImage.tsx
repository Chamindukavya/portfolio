import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface MonochromeImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  imgClassName?: string;
}

export function MonochromeImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  imgClassName = 'h-full w-full object-cover',
}: MonochromeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-ink-dots border-2 border-black p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="bg-white border-2 border-black px-3 py-2 flex flex-col items-center gap-1.5">
          <ImageOff className="w-5 h-5 text-black" aria-hidden="true" />
          <span className="font-mono-tabular text-xs font-semibold text-black max-w-[180px] truncate">
            {fallbackLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-white ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
