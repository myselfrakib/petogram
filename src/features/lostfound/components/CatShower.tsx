import { motion } from 'framer-motion';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.5 + (i % 3) * 2.5) % 92}%`,
  delay: (i % 6) * 0.14,
  duration: 1.8 + (i % 4) * 0.28,
  size: 52 + (i % 3) * 14,
  rotate: i % 2 === 0 ? 14 : -14,
}));

export function CatShower({
  type,
  burstKey,
}: {
  type: 'happy' | 'sad' | null;
  burstKey: number;
}) {
  if (!type) return null;

  const src = type === 'happy' ? '/assets/happy-cat.png' : '/assets/sad-cat.jpg';
  const alt = type === 'happy' ? 'Happy cat' : 'Sad flower gato triste';

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      {PARTICLES.map((p) => (
        <motion.img
          key={p.id}
          src={src}
          alt={alt}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
          }}
          initial={{ y: -90, opacity: 0, rotate: 0, scale: 0.85 }}
          animate={
            type === 'happy'
              ? {
                  y: ['0vh', '105vh'],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, p.rotate, -p.rotate, 0],
                  scale: [0.9, 1.1, 0.95, 1.05],
                }
              : {
                  y: ['0vh', '105vh'],
                  opacity: [0, 0.95, 0.95, 0],
                  rotate: [0, p.rotate / 2],
                }
          }
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: 'easeIn',
          }}
          className="absolute top-0 rounded-[12px] object-cover shadow-md"
        />
      ))}
    </div>
  );
}

