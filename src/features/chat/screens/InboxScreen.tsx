import { useState } from 'react';
import { ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, IconButton, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function InboxScreen() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const chats = useAppStore((s) => s.chats);
  const sendMessage = useAppStore((s) => s.sendMessage);

  const [text, setText] = useState('');
  const activeChat = chatId ? chats.find((c) => c.id === chatId) : null;

  if (activeChat) {
    return (
      <div className="flex flex-col h-screen bg-[var(--bg)]">
        <header className="flex items-center gap-3 px-4 py-3 bg-[var(--surface)] border-b border-[var(--border)]">
          <IconButton aria-label="Back" onClick={() => navigate('/inbox')}>
            <ArrowLeft size={20} />
          </IconButton>
          <Avatar
            src={activeChat.peerAvatar}
            alt={activeChat.peerName}
            size={38}
          />
          <div className="flex-1 min-w-0">
            <div className="font-bold text-[15px] truncate">
              {activeChat.peerName}
            </div>
            {activeChat.contextBadge && (
              <div className="text-[11px] font-semibold text-[var(--alert)]">
                {activeChat.contextBadge}
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
          {activeChat.messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[78%] rounded-[16px] px-3.5 py-2.5 text-[14px] ${
                m.sender === 'me'
                  ? 'self-end bg-[var(--primary)] text-[#221C18]'
                  : 'self-start bg-[var(--surface)] border border-[var(--border)]'
              }`}
            >
              <div>{m.text}</div>
              <div className="text-[10px] opacity-70 mt-1 text-right">
                {m.time}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            sendMessage(activeChat.id, text.trim());
            setText('');
          }}
          className="p-3 bg-[var(--surface)] border-t border-[var(--border)] flex gap-2 items-center"
        >
          <Input
            placeholder="Message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <IconButton type="submit" tone="primary" aria-label="Send">
            <Send size={18} />
          </IconButton>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">Messages</h1>
      </div>

      {chats.length === 0 ? (
        <EmptyState
          icon={<MessageSquare size={22} />}
          title="No messages yet"
          description="Message a pet owner from their profile or a lost pet alert."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {chats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/inbox/${c.id}`)}
              className="flex items-center gap-3 p-3 bg-[var(--surface)] rounded-[16px] border border-[var(--border)] text-left cursor-pointer"
            >
              <Avatar src={c.peerAvatar} alt={c.peerName} size={46} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="font-bold truncate">{c.peerName}</span>
                  <span className="text-[11px] text-[var(--muted)]">
                    {c.updatedAt}
                  </span>
                </div>
                {c.contextBadge && (
                  <span className="text-[11px] font-semibold text-[var(--alert)]">
                    {c.contextBadge}
                  </span>
                )}
                <div className="text-[13px] text-[var(--muted)] truncate">
                  {c.lastMessage}
                </div>
              </div>
              {c.unread > 0 && (
                <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-[#221C18] text-[11px] font-bold flex items-center justify-center">
                  {c.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

