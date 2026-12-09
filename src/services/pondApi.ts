import type { AccessoryType, DuckType } from '../types/pond';

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '';

export interface ApiDuckDto {
  id: string;
  name?: string | null;
  note?: string | null;
  duckType: DuckType;
  accessory: AccessoryType;
  rx: number;
  ry: number;
  isUser?: boolean;
}

export interface ApiBottleDto {
  id: string;
  message: string;
  rx: number;
  ry: number;
}

export interface PondStateResponse {
  ducks: ApiDuckDto[];
  bottles: ApiBottleDto[];
}

export async function fetchPondState(): Promise<PondStateResponse | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/pond-state`);
    if (!res.ok) return null;
    return (await res.json()) as PondStateResponse;
  } catch {
    return null;
  }
}

export async function postDuck(duck: ApiDuckDto): Promise<void> {
  if (!API_BASE) {
    console.warn('VITE_API_URL tanımlı değil, POST /ducks atlandı.');
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/ducks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: duck.id,
        name: duck.name ?? null,
        note: duck.note ?? null,
        duck_type: duck.duckType,
        accessory: duck.accessory,
        rx: duck.rx,
        ry: duck.ry,
        is_user: duck.isUser ?? false,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error('POST /ducks başarısız:', res.status, errText);
    }
  } catch (err) {
    console.error('POST /ducks bağlantı hatası:', err);
  }
}

export async function postBottle(bottle: ApiBottleDto): Promise<void> {
  if (!API_BASE) return;
  try {
    await fetch(`${API_BASE}/bottles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bottle),
    });
  } catch {
    // Bağlantı yoksa yerel modda devam et
  }
}