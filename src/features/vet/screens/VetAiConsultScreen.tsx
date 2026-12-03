import { useState } from 'react';
import { ArrowLeft, Send, Sparkles, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Chip, IconButton, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import type { PetProfile } from '../../../types';

interface AiMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  suggestVet?: boolean;
}

const QUICK_PROMPTS = [
  'Not eating today',
  'Vomiting or upset stomach',
  'Scratching & skin itch',
  'Limping after walk',
  'Vaccine schedule',
];

function buildAiReply(query: string, pet?: PetProfile): { text: string; suggestVet: boolean } {
  const q = query.toLowerCase();
  const petLabel = pet ? `${pet.name} (${pet.breed}, ${pet.ageText})` : 'your pet';

  if (q.includes('vomit') || q.includes('stomach') || q.includes('diarr')) {
    return {
      text: `For ${petLabel}, occasional mild upset can happen, but watch closely:\n• Withhold heavy food for 6–8 hours while keeping fresh water available in small sips.\n• Avoid milk, spicy food, or human painkillers.\n• Seek urgent vet care if there is blood, repeated vomiting (>3 times), lethargy, or a swollen belly.`,
      suggestVet: true,
    };
  }
  if (q.includes('not eating') || q.includes('appetite') || q.includes('eat')) {
    return {
      text: `If ${petLabel} is skipping a meal:\n• Check for fever (warm ears/lethargy), mouth pain, or recent diet changes.\n• Try offering warm bland food (plain boiled rice + chicken/pumpkin for dogs, or warm wet food for cats).\n• If ${pet?.name || 'your pet'} refuses food for >24 hours (or >12 hours for puppies/kittens/cats), book a vet checkup.`,
      suggestVet: true,
    };
  }
  if (q.includes('scratch') || q.includes('itch') || q.includes('skin') || q.includes('rash')) {
    return {
      text: `Itching in ${petLabel} is commonly caused by fleas, ticks, seasonal allergies, or damp fur:\n• Part the coat around the ears, belly, and base of the tail to check for redness or ticks.\n• Keep the area clean and dry; avoid human anti-itch creams.\n• A vet can prescribe targeted anti-parasitic or allergy relief.`,
      suggestVet: true,
    };
  }
  if (q.includes('limp') || q.includes('paw') || q.includes('leg')) {
    return {
      text: `For limping in ${petLabel}:\n• Gently inspect paw pads and between toes for thorns, cuts, or ticks.\n• Rest ${pet?.name || 'them'} for 24 hours (short leash potty breaks only).\n• If there is visible swelling, crying in pain, or no improvement in 24 hours, book a clinic or home visit.`,
      suggestVet: true,
    };
  }
  if (q.includes('vaccine') || q.includes('booster')) {
    return {
      text: `For ${petLabel}: adult pets typically need an annual Rabies booster and core vaccine booster (DHPPi for dogs, FVRCP for cats), plus regular deworming every 3 months. You can check and log due dates in Pet Health Records on the Vet tab.`,
      suggestVet: false,
    };
  }
  return {
    text: `Thanks for sharing about ${petLabel}. Keep them hydrated and comfortable, and monitor energy, appetite, and bathroom habits over the next 12–24 hours. If symptoms worsen or you’d like a diagnosis, connect with a verified vet on Petogram.`,
    suggestVet: true,
  };
}

export function VetAiConsultScreen() {
  const navigate = useNavigate();
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);

  const [selectedPetId, setSelectedPetId] = useState(activePetId);
  const selectedPet = pets.find((p) => p.id === selectedPetId) || pets[0];

  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'ai_welcome',
      sender: 'ai',
      text: `Hi! I’m Petogram AI Vet Assistant. Tell me what’s going on with ${
        selectedPet ? selectedPet.name : 'your pet'
      }, and I’ll help with quick symptom triage and care tips.`,
    },
  ]);
  const [input, setInput] = useState('');

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const userMsg: AiMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildAiReply(trimmed, selectedPet);
    const aiMsg: AiMessage = {
      id: `a_${Date.now() + 1}`,
      sender: 'ai',
      text: reply.text,
      suggestVet: reply.suggestVet,
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen bg-[var(--bg)]">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 bg-[var(--surface)] border-b border-[var(--border)]">
        <IconButton aria-label="Back" onClick={() => navigate('/vet')}>
          <ArrowLeft size={20} />
        </IconButton>
        <div className="flex-1 min-w-0">
          <div className="font-heading font-extrabold text-[18px] flex items-center gap-1.5">
            <Sparkles size={18} className="text-[var(--teal)]" />
            AI Vet Consult
          </div>
          <div className="text-[12px] text-[var(--muted)]">
            24/7 symptom triage &amp; care guidance
          </div>
        </div>
      </header>

      {/* Pet selector + disclaimer */}
      <div className="px-4 pt-3 pb-2 flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {pets.map((p) => (
            <Chip
              key={p.id}
              active={p.id === selectedPetId}
              onClick={() => setSelectedPetId(p.id)}
            >
              {p.name} ({p.species})
            </Chip>
          ))}
        </div>
        <div className="text-[11px] text-[var(--muted)] bg-[var(--surface)] rounded-[10px] px-3 py-2 border border-[var(--border)]">
          AI guidance is for general triage only, not a medical diagnosis. In an
          emergency, call a vet clinic immediately.
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-[16px] px-3.5 py-2.5 text-[14px] whitespace-pre-line ${
              m.sender === 'user'
                ? 'self-end bg-[var(--primary)] text-[#221C18]'
                : 'self-start bg-[var(--surface)] border border-[var(--border)]'
            }`}
          >
            <div>{m.text}</div>
            {m.suggestVet && (
              <div className="mt-2.5 pt-2 border-t border-[var(--border)]">
                <Button
                  variant="teal"
                  fullWidth
                  onClick={() => navigate('/vet/book/vet_1?mode=online')}
                >
                  <Stethoscope size={15} /> Book a verified vet
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick symptom chips */}
      <div className="flex gap-2 px-4 py-2 overflow-x-auto no-scrollbar border-t border-[var(--border)] bg-[var(--bg)]">
        {QUICK_PROMPTS.map((qp) => (
          <Chip key={qp} onClick={() => sendPrompt(qp)}>
            {qp}
          </Chip>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 bg-[var(--surface)] border-t border-[var(--border)] flex gap-2 items-center"
      >
        <Input
          placeholder={`Ask about ${selectedPet?.name || 'your pet'}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <IconButton type="submit" tone="primary" aria-label="Send">
          <Send size={18} />
        </IconButton>
      </form>
    </div>
  );
}
