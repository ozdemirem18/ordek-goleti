import { useState } from 'react';
import { DuckCreatorModal } from './components/DuckCreatorModal';
import { HudOverlay } from './components/HudOverlay';
import { LetterModal } from './components/LetterModal';
import {
  PondCanvas,
  type CatchEventPayload,
  type NewDuckRequest,
  type NewLetterRequest,
} from './components/PondCanvas';
import type { AccessoryType, DuckType } from './types/pond';

export default function App() {
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [rodActive, setRodActive] = useState(false);
  const [newDuckRequest, setNewDuckRequest] = useState<NewDuckRequest | null>(null);
  const [newLetterRequest, setNewLetterRequest] = useState<NewLetterRequest | null>(null);
  const [catchMessage, setCatchMessage] = useState<string | null>(null);
  const [caughtBottleMessage, setCaughtBottleMessage] = useState<string | null>(null);
  const [bottleNotes, setBottleNotes] = useState<string[]>([]);

  const handleCreateDuck = (payload: {
    duckType: DuckType;
    accessory: AccessoryType;
    name: string;
    note: string;
  }) => {
    setNewDuckRequest({
      id: Date.now(),
      ...payload,
    });
  };

  const handleSendLetter = (text: string) => {
    setNewLetterRequest({
      id: Date.now(),
      text,
    });
  };

  const handleCatch = (payload: CatchEventPayload) => {
    if (payload.kind === 'bottle' && payload.message) {
      setCaughtBottleMessage(payload.message);
      setBottleNotes((prev) => [payload.message!, ...prev]);
      return;
    }

    const msg = `Yakalandı: ${payload.label}!`;
    setCatchMessage(msg);
    window.setTimeout(() => {
      setCatchMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  return (
    <div style={{ margin: 0, padding: 0, overflow: 'hidden', width: '100vw', height: '100vh', position: 'relative' }}>
      <PondCanvas
        rodActive={rodActive}
        newDuckRequest={newDuckRequest}
        newLetterRequest={newLetterRequest}
        onCatch={handleCatch}
      />

      <HudOverlay
        onOpenDuckCreator={() => setIsCreatorOpen(true)}
        onOpenLetterModal={() => setIsLetterOpen(true)}
        onToggleRod={() => setRodActive((prev) => !prev)}
        rodActive={rodActive}
        lastCatchText={catchMessage}
        caughtBottleMessage={caughtBottleMessage}
        onCloseCaughtBottle={() => setCaughtBottleMessage(null)}
        bottleNotes={bottleNotes}
      />

      <DuckCreatorModal
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onCreateDuck={handleCreateDuck}
      />

      <LetterModal
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
        onSendLetter={handleSendLetter}
      />
    </div>
  );
}