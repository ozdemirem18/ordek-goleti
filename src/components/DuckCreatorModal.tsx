import { useState } from 'react';
import { ACCESSORY_OPTIONS, ASSET_PATHS, DUCK_OPTIONS } from '../data/assets';
import type { AccessoryType, DuckType } from '../types/pond';

interface DuckCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateDuck: (payload: {
    duckType: DuckType;
    accessory: AccessoryType;
    name: string;
    note: string;
  }) => void;
}

export function DuckCreatorModal({ isOpen, onClose, onCreateDuck }: DuckCreatorModalProps) {
  const [duckType, setDuckType] = useState<DuckType>('yellow');
  const [accessory, setAccessory] = useState<AccessoryType>('hat_straw');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateDuck({
      duckType,
      accessory,
      name: name.trim(),
      note: note.trim(),
    });
    setName('');
    setNote('');
    onClose();
  };

  const isSmallOverlay = accessory === 'glasses' || accessory === 'bow_pink' || accessory === 'flower';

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
        onSubmit={handleSubmit}
        style={{
          width: 'min(440px, 92vw)',
          backgroundColor: '#fffdf7',
          border: '2px solid #cbd5e1',
          borderRadius: '18px',
          padding: '20px',
          boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
          color: '#1e293b',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Ördek Tasarla</h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: '8px',
              padding: '4px 10px',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        {/* Canlı Önizleme */}
        <div
          style={{
            position: 'relative',
            height: 130,
            borderRadius: 14,
            background: 'linear-gradient(180deg, #bae6fd 0%, #7dd3fc 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
            border: '1px solid #93c5fd',
          }}
        >
          <img
            src={ASSET_PATHS.ducks[duckType]}
            alt={duckType}
            style={{ width: 92, height: 92, objectFit: 'contain' }}
          />
          {accessory !== 'none' && (
            <img
              src={ASSET_PATHS.accessories[accessory]}
              alt={accessory}
              style={{
                position: 'absolute',
                width: isSmallOverlay ? 46 : 58,
                height: isSmallOverlay ? 46 : 58,
                objectFit: 'contain',
                top: accessory === 'glasses' ? 52 : accessory === 'bow_pink' ? 66 : accessory === 'flower' ? 38 : 16,
              }}
            />
          )}
        </div>

        {/* Ördek Türü Seçimi */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Ördek Rengi / Türü</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {DUCK_OPTIONS.map((opt) => {
              const active = duckType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDuckType(opt.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 10px',
                    borderRadius: 10,
                    border: active ? '2px solid #0284c7' : '1px solid #cbd5e1',
                    backgroundColor: active ? '#e0f2fe' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: opt.swatch,
                      border: '1px solid #64748b',
                    }}
                  />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Aksesuar Seçimi */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Aksesuar</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxHeight: 92, overflowY: 'auto' }}>
            {ACCESSORY_OPTIONS.map((acc) => {
              const active = accessory === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setAccessory(acc.id)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: 9,
                    border: active ? '2px solid #0284c7' : '1px solid #cbd5e1',
                    backgroundColor: active ? '#e0f2fe' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* İsim ve Kısa Not */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          <input
            type="text"
            placeholder="Ördek adı (opsiyonel)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            style={{
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13,
            }}
          />
          <input
            type="text"
            placeholder="Kısa not (opsiyonel)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={40}
            style={{
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13,
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Vazgeç
          </button>
          <button
            type="submit"
            style={{
              padding: '9px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#0284c7',
              color: '#ffffff',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Gölete Bırak
          </button>
        </div>
      </form>
    </div>
  );
}