import { useState } from 'react';

interface HudOverlayProps {
  onOpenDuckCreator: () => void;
  onOpenLetterModal: () => void;
  onToggleRod: () => void;
  rodActive: boolean;
  lastCatchText: string | null;
  caughtBottleMessage: string | null;
  onCloseCaughtBottle: () => void;
  bottleNotes: string[];
}

export function HudOverlay({
  onOpenDuckCreator,
  onOpenLetterModal,
  onToggleRod,
  rodActive,
  lastCatchText,
  caughtBottleMessage,
  onCloseCaughtBottle,
  bottleNotes,
}: HudOverlayProps) {
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <>
      {lastCatchText && (
        <div
          style={{
            position: 'fixed',
            top: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(255, 253, 247, 0.95)',
            border: '1.5px solid #94a3b8',
            borderRadius: 999,
            padding: '8px 18px',
            fontSize: 13,
            fontWeight: 700,
            color: '#0f172a',
            boxShadow: '0 8px 20px rgba(0,0,0,0.14)',
            zIndex: 25,
            fontFamily: 'sans-serif',
          }}
        >
          {lastCatchText}
        </div>
      )}

      {caughtBottleMessage && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 35,
            fontFamily: 'sans-serif',
          }}
        >
          <div
            style={{
              width: 'min(390px, 90vw)',
              backgroundColor: '#fffdf7',
              border: '2px solid #d97706',
              borderRadius: 18,
              padding: 20,
              boxShadow: '0 18px 40px rgba(0,0,0,0.25)',
              color: '#1e293b',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: '#b45309', marginBottom: 6 }}>
              OLTAYLA ŞİŞE YAKALANDI
            </div>
            <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.55, fontStyle: 'italic' }}>
              “{caughtBottleMessage}”
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={onCloseCaughtBottle}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#0284c7',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}

      {notesOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 78,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(380px, 90vw)',
            maxHeight: 230,
            overflowY: 'auto',
            backgroundColor: 'rgba(255, 253, 247, 0.97)',
            border: '1.5px solid #cbd5e1',
            borderRadius: 16,
            padding: 14,
            boxShadow: '0 14px 32px rgba(15, 23, 42, 0.2)',
            zIndex: 25,
            fontFamily: 'sans-serif',
            color: '#1e293b',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <strong style={{ fontSize: 13 }}>Yakalanan Şişe Notları ({bottleNotes.length})</strong>
            <button
              type="button"
              onClick={() => setNotesOpen(false)}
              style={{
                border: 'none',
                background: '#f1f5f9',
                borderRadius: 6,
                padding: '2px 8px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✕
            </button>
          </div>

          {bottleNotes.length === 0 ? (
            <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
              Oltayı alıp göletteki şişelere denk getirerek notları toplayabilirsin.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
              {bottleNotes.map((note, index) => (
                <li key={`${index}-${note}`} style={{ marginBottom: 4 }}>
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div
        style={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 10,
          backgroundColor: 'rgba(255, 253, 247, 0.92)',
          backdropFilter: 'blur(6px)',
          padding: '10px 14px',
          borderRadius: 16,
          border: '1.5px solid #cbd5e1',
          boxShadow: '0 10px 28px rgba(15, 23, 42, 0.18)',
          zIndex: 20,
          fontFamily: 'sans-serif',
        }}
      >
        <button
          type="button"
          onClick={onOpenDuckCreator}
          style={{
            padding: '9px 14px',
            borderRadius: 11,
            border: 'none',
            backgroundColor: '#0284c7',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Ördek Yap
        </button>

        <button
          type="button"
          onClick={onOpenLetterModal}
          style={{
            padding: '9px 14px',
            borderRadius: 11,
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Mesaj Bırak
        </button>

        <button
          type="button"
          onClick={onToggleRod}
          style={{
            padding: '9px 14px',
            borderRadius: 11,
            border: rodActive ? '2px solid #d97706' : '1px solid #cbd5e1',
            backgroundColor: rodActive ? '#fef3c7' : '#ffffff',
            color: '#0f172a',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {rodActive ? 'Oltayı Çek' : 'Oltayı Al'}
        </button>

        <button
          type="button"
          onClick={() => setNotesOpen((prev) => !prev)}
          style={{
            padding: '9px 14px',
            borderRadius: 11,
            border: '1px solid #cbd5e1',
            backgroundColor: notesOpen ? '#e0f2fe' : '#ffffff',
            color: '#0f172a',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Notlar ({bottleNotes.length})
        </button>
      </div>
    </>
  );
}