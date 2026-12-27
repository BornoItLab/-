import { useState } from 'react';
import { ShoppingBasket } from 'lucide-react';

interface MarketImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MarketImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: MarketImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBF3EE] text-[#165B3A] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShoppingBasket className="w-8 h-8 opacity-60 mb-1.5" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#56635A] px-3 text-center truncate max-w-full">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
