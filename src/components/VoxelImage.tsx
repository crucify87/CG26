import { useState } from 'react';

interface VoxelImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function VoxelImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'deployed_code',
  fallbackLabel,
}: VoxelImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-container-high dark:from-dark-surface-container-low dark:via-dark-surface-container dark:to-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant p-4 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-3xl text-light-primary dark:text-dark-primary" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-label text-xs font-bold tracking-tight">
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
