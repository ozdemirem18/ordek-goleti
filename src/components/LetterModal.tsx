import { useState } from 'react';

interface LetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendLetter: (text: string) => void;
}

export function LetterModal({ isOpen, onClose, onSendLetter }: LetterModalProps) {
  const [text, setText] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendLetter(text.trim());
    setText('');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30,
      }}
    >
      <form
        onSubmit={handleSend}
        style={{
          width: 'min(410px, 92vw)',
          backgroundColor: '#fffdf7',
          border: '2px solid #cbd5e1',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
          color: '#1e293b',
          fontFamily: 'sans-serif',
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 10, fontSize: 17 }}>Mesaj Bırak</h3>
        <p style={{ marginTop: 0, marginBottom: 10, fontSize: 12, color: '#64748b' }}>
          Notun cam şişeye koyulup gölete bırakılacak; oltayla yakalayanlar okuyabilecek.
        </p>
        <textarea
          rows={4}
          placeholder="Gölete bırakmak istediğin küçük bir mesaj yaz..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={160}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: 10,
            borderRadius: 10,
            border: '1px solid #cbd5e1',
            fontSize: 13,
            resize: 'none',
            marginBottom: 14,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 13px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Kapat
          </button>
          <button
            type="submit"
            style={{
              padding: '8px 15px',
              borderRadius: 10,
              border: 'none',
              background: '#0284c7',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Şişeyi Bırak
          </button>
        </div>
      </form>
    </div>
  );
}