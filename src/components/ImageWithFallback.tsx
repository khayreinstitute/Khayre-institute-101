import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} ${className} relative overflow-hidden bg-gradient-to-br from-[#F1F5F2] via-[#E8EFEA] to-[#DCE8DF] flex flex-col items-center justify-center p-6 text-center border border-[#E2EAE4]`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 text-[#1B5E20]/70 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#4A5D50] max-w-[200px] leading-relaxed">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover`}
      loading="lazy"
    />
  );
}
