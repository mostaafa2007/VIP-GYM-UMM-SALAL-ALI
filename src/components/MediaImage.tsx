import { useState } from 'react';
import { Dumbbell, Expand } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MediaImageProps {
  src: string;
  alt: string;
  fallbackTitle?: string;
  className?: string;
  preserveFull?: boolean;
  priority?: boolean;
  onInspect?: () => void;
  showInspectHint?: boolean;
}

export function MediaImage({
  src,
  alt,
  fallbackTitle = 'VIP GYM',
  className = '',
  preserveFull = false,
  priority = false,
  onInspect,
  showInspectHint = false,
}: MediaImageProps) {
  const { isRtl } = useApp();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const inner = (
    <div className={`relative overflow-hidden bg-[#101014] ${className}`}>
      {!loaded && !failed && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#141419] via-[#1B1B22] to-[#111115] animate-pulse"
          aria-hidden="true"
        />
      )}

      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-5 text-center bg-gradient-to-br from-[#16161B] to-[#0C0C0F]">
          <Dumbbell className="w-7 h-7 text-[#F5B700]" />
          <p className="font-display text-lg font-bold text-white">{fallbackTitle}</p>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full ${
            preserveFull ? 'object-contain bg-[#0A0A0D]' : 'object-cover'
          } transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${onInspect ? 'group-hover:scale-[1.045]' : ''}`}
        />
      )}

      {onInspect && showInspectHint && !failed && (
        <span
          className={`absolute bottom-3.5 ${
            isRtl ? 'left-3.5' : 'right-3.5'
          } inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#070708]/75 backdrop-blur-md text-white border border-white/15 group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] transition-colors`}
          aria-hidden="true"
        >
          <Expand className="w-4 h-4" />
        </span>
      )}
    </div>
  );

  if (onInspect) {
    return (
      <button
        type="button"
        onClick={onInspect}
        className="group block w-full h-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E]"
        aria-label={alt}
      >
        {inner}
      </button>
    );
  }

  return inner;
}
