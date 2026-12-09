import type { AccessoryType, DuckType } from '../types/pond';

export const ASSET_PATHS = {
  bg: '/asset/bg/pond.jpg',

  ducks: {
    white: '/asset/ducks/duck_white.png',
    yellow: '/asset/ducks/duck_yellow.png',
    mallard: '/asset/ducks/duck_mallard.png',
    blue: '/asset/ducks/duck_blue.png',
    peach: '/asset/ducks/duck_peach.png',
  },

  accessories: {
    bow_pink: '/asset/accessories/bow_pink.png',
    crown: '/asset/accessories/crown.png',
    flower: '/asset/accessories/flower.png',
    glasses: '/asset/accessories/glasses.png',
    hat_beanie: '/asset/accessories/hat_beanie.png',
    hat_chef: '/asset/accessories/hat_chef.png',
    hat_cowboy: '/asset/accessories/hat_cowboy.png',
    hat_frog: '/asset/accessories/hat_frog.png',
    hat_straw: '/asset/accessories/hat_straw.png',
    scarf_red: '/asset/accessories/scarf_red.png',
  },

  props: {
    lilypad1: '/asset/props/lilypad_1.png',
    lilypadFlower: '/asset/props/lilypad_flower.png',
    bottle: '/asset/props/bottle_1.png',
    boat: '/asset/props/boat.png',
    rod: '/asset/props/rod.png',
    bobber: '/asset/props/bobber.png',
  },
} as const;

export const DUCK_OPTIONS: { id: DuckType; label: string; swatch: string }[] = [
  { id: 'white', label: 'Beyaz', swatch: '#f8fafc' },
  { id: 'yellow', label: 'Sarı', swatch: '#fde047' },
  { id: 'mallard', label: 'Yeşil Baş', swatch: '#22c55e' },
  { id: 'blue', label: 'Mavi Gri', swatch: '#94a3b8' },
  { id: 'peach', label: 'Pembe', swatch: '#fda4af' },
];

export const ACCESSORY_OPTIONS: { id: AccessoryType; label: string }[] = [
  { id: 'none', label: 'Yok' },
  { id: 'hat_straw', label: 'Hasır Şapka' },
  { id: 'hat_beanie', label: 'Bere' },
  { id: 'hat_frog', label: 'Kurbağa Şapka' },
  { id: 'hat_chef', label: 'Şef Şapkası' },
  { id: 'hat_cowboy', label: 'Kovboy Şapka' },
  { id: 'crown', label: 'Taç' },
  { id: 'glasses', label: 'Gözlük' },
  { id: 'bow_pink', label: 'Pembe Fiyonk' },
  { id: 'flower', label: 'Çiçek Toka' },
  { id: 'scarf_red', label: 'Kırmızı Atkı' },
];