interface BrandLogoProps {
  variant?: 'inline' | 'stacked';
  className?: string;
}

/**
 * Official VIP GYM UMM SALAL ALI emblem and wordmark.
 */
export function BrandLogo({ variant = 'inline', className = '' }: BrandLogoProps) {
  const mark = (
    <img
      src="/vip-logo.png"
      alt="VIP GYM logo"
      className={
        variant === 'stacked'
          ? 'w-20 h-20 object-contain shrink-0 rounded-full ring-2 ring-[#F5B700]/45 bg-[#070708] shadow-[0_10px_30px_-8px_rgba(225,29,46,0.45)]'
          : 'w-9 h-9 object-contain shrink-0 rounded-full ring-1 ring-[#F5B700]/45 bg-[#070708] shadow-[0_4px_14px_-4px_rgba(225,29,46,0.4)]'
      }
      draggable={false}
    />
  );

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center gap-2.5 select-none ${className}`}>
        {mark}
        <span className="font-display font-extrabold text-3xl tracking-[0.08em] text-white leading-none whitespace-nowrap">
          <span className="text-[#E11D2E]">VIP</span> GYM
        </span>
        <span className="text-[11px] tracking-[0.2em] text-[#F5B700] font-semibold">
          UMM SALAL ALI
        </span>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {mark}
      <span className="font-display font-extrabold text-xl tracking-[0.05em] text-white leading-none whitespace-nowrap">
        <span className="text-[#E11D2E]">VIP</span> GYM
      </span>
    </span>
  );
}
