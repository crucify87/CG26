import { memo, useState } from 'react';

interface VoxelImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export const VoxelImage = memo(function VoxelImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'deployed_code',
  fallbackLabel,
  priority = false,
}: VoxelImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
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
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
});
