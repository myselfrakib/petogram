import { useEffect, useRef, useState } from 'react';

export function ReelVideo({
  src,
  showTimeline = true,
  className = '',
}: {
  src: string;
  showTimeline?: boolean;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [src]);

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration || Number.isNaN(v.duration)) return;
    setProgress((v.currentTime / v.duration) * 100);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v || !v.duration || Number.isNaN(v.duration)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    v.currentTime = ratio * v.duration;
    setProgress(ratio * 100);
  };

  return (
    <div className={`relative w-full h-full bg-[#14110F] ${className}`}>
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onLoadedData={() => {
          const v = videoRef.current;
          if (v) {
            v.muted = true;
            v.play().catch(() => {});
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        className="w-full h-full object-cover"
      />
      {showTimeline && (
        <div
          onClick={handleSeek}
          className="absolute bottom-0 inset-x-0 h-2.5 flex items-end cursor-pointer z-10"
        >
          <div className="w-full h-[3px] bg-white/30 overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-[width] duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
