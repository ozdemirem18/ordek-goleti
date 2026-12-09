export type DuckType = 'white' | 'yellow' | 'mallard' | 'blue' | 'peach';

export type AccessoryType =
  | 'none'
  | 'bow_pink'
  | 'crown'
  | 'flower'
  | 'glasses'
  | 'hat_beanie'
  | 'hat_chef'
  | 'hat_cowboy'
  | 'hat_frog'
  | 'hat_straw'
  | 'scarf_red';

export interface Duck {
  id: string;
  name?: string;
  note?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  duckType: DuckType;
  accessory: AccessoryType;
  isUser?: boolean;
}

export interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export interface BobberState {
  rx: number;
  ry: number;
  cast: boolean;
}

export interface PondCatchItem {
  id: string;
  kind: 'fish' | 'bottle';
  label: string;
  message?: string;
  rx: number;
  ry: number;
  vx: number;
  vy: number;
}