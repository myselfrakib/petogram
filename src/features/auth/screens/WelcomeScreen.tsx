import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake, Camera, Stethoscope } from 'lucide-react';
import { Button } from '../../../components/ui';

const SLIDES = [
  {
    title: 'Share every wag, purr and zoomie',
    body: 'Create dedicated profiles for each of your pets. Post photos, 60-second reels and 24-hour stories.',
    bg: '#E9C9A8',
    icon: Camera,
  },
  {
    title: 'Find lost pets faster together',
    body: 'Send geo-targeted alerts to neighbours within 1–25 km and collect live sightings on the map.',
    bg: '#F2B9A5',
    icon: HeartHandshake,
  },
  {
    title: 'Care that comes to you',
    body: 'Book verified vets, keep vaccine records handy and discover pet nutrition picked for your companion.',
    bg: '#B9D8C8',
    icon: Stethoscope,
  },
];

export function WelcomeScreen() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const Icon = slide.icon;

  return (
    <div className="min-h-screen flex flex-col p-6 bg-[var(--bg)]">
      <div className="flex justify-between items-center">
        <span className="font-heading font-extrabold text-[22px]">Petogram</span>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="min-h-[44px] px-3 font-semibold text-[var(--muted)] cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div
        style={{ backgroundColor: slide.bg }}
        className="mt-6 h-[300px] rounded-[24px] flex items-center justify-center transition-colors"
      >
        <div className="w-24 h-24 rounded-full bg-white/80 flex items-center justify-center text-[#221C18]">
          <Icon size={44} />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <h1 className="font-heading font-extrabold text-[28px] leading-tight">
          {slide.title}
        </h1>
        <p className="text-[15px] text-[var(--muted)]">{slide.body}</p>
      </div>

      <div className="mt-auto pt-6 flex flex-col gap-4">
        <div className="flex justify-center gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setStep(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === step
                  ? 'w-7 bg-[var(--primary)]'
                  : 'w-2 bg-[var(--border-strong)]'
              }`}
            />
          ))}
        </div>

        {step < SLIDES.length - 1 ? (
          <Button fullWidth onClick={() => setStep(step + 1)}>
            Next
          </Button>
        ) : (
          <Button fullWidth onClick={() => navigate('/login')}>
            Get started
          </Button>
        )}
      </div>
    </div>
  );
}

