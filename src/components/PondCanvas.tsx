import { useEffect, useRef } from 'react';
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
import type {
  AccessoryType,
  BobberState,
  Duck,
  PondCatchItem,
  Ripple,
} from '../types/pond';
import { ASSET_PATHS } from '../data/assets';
import { fetchPondState, postBottle, postDuck } from '../services/pondApi';

export interface NewDuckRequest {
  id: number;
  duckType: Duck['duckType'];
  accessory: AccessoryType;
  name?: string;
  note?: string;
}

export interface NewLetterRequest {
  id: number;
  text: string;
}

export interface CatchEventPayload {
  kind: 'fish' | 'bottle';
  label: string;
  message?: string;
}

interface PondCanvasProps {
  rodActive: boolean;
  newDuckRequest: NewDuckRequest | null;
  newLetterRequest: NewLetterRequest | null;
  onCatch: (payload: CatchEventPayload) => void;
}

const FALLBACK_BOTTLE_MESSAGES = [
  'Bugün suyun yüzeyi ayna gibi; küçük bir mola ver.',
  'Şapkasını eğik takan ördekler daha hızlı yüzer.',
  'Bu gölette bırakılan her not bir gün doğru kişiye ulaşır.',
  'Akşamüstü ışığında gölet bambaşka bir renge bürünüyor.',
];

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  img.onerror = () => console.warn(`Görsel yüklenemedi: ${src}`);
  return img;
}

function isReady(img?: HTMLImageElement): boolean {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

export function PondCanvas({
  rodActive,
  newDuckRequest,
  newLetterRequest,
  onCatch,
}: PondCanvasProps) {

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rodActiveRef = useRef(rodActive);
  const onCatchRef = useRef(onCatch);

  rodActiveRef.current = rodActive;
  onCatchRef.current = onCatch;

  const ducksRef = useRef<Duck[]>([
    { id: '1', name: 'Sen', x: 460, y: 510, vx: 0.45, vy: 0.2, angle: 0, duckType: 'white', accessory: 'none', isUser: true },
    { id: '2', name: 'Limon', x: 240, y: 520, vx: -0.4, vy: 0.28, angle: 0, duckType: 'yellow', accessory: 'hat_straw' },
    { id: '3', name: 'Yosun', x: 470, y: 310, vx: 0.35, vy: -0.36, angle: 0, duckType: 'mallard', accessory: 'none' },
    { id: '4', name: 'Bulut', x: 380, y: 150, vx: -0.35, vy: -0.22, angle: 0, duckType: 'blue', accessory: 'glasses' },
    { id: '5', name: 'Şeftali', x: 520, y: 390, vx: 0.42, vy: -0.18, angle: 0, duckType: 'peach', accessory: 'bow_pink' },
  ]);

  const catchItemsRef = useRef<PondCatchItem[]>([
    { id: 'f1', kind: 'fish', label: 'Gümüş Balık', rx: 0.36, ry: 0.44, vx: 0.0005, vy: 0.0002 },
    { id: 'f2', kind: 'fish', label: 'Benekli Sazan', rx: 0.68, ry: 0.36, vx: -0.0004, vy: 0.0003 },
    { id: 'f3', kind: 'fish', label: 'Minik Yayın', rx: 0.62, ry: 0.65, vx: 0.0003, vy: -0.0003 },
    { id: 'b1', kind: 'bottle', label: 'Cam Şişe', message: 'Bugün gölet çok sakin, dinlenmek için harika bir gün.', rx: 0.57, ry: 0.28, vx: 0.0002, vy: 0.00015 },
    { id: 'b2', kind: 'bottle', label: 'Cam Şişe', message: 'Bir ördeğe şapka giydirip kıyı boyunca yarıştır!', rx: 0.76, ry: 0.74, vx: -0.0002, vy: 0.0002 },
  ]);

  const bobberRef = useRef<BobberState>({ rx: 0.52, ry: 0.54, cast: false });
  const ripplesRef = useRef<Ripple[]>([]);
  const rodPulseRef = useRef(0);

  // Veritabanındaki mevcut ördek ve şişeleri yükle
  useEffect(() => {
    let active = true;
    fetchPondState().then((data) => {
      console.log('Gelen veritabanı verisi:', data);
      if (!active || !data) return;
      const w = canvasRef.current?.width || window.innerWidth;
      const h = canvasRef.current?.height || window.innerHeight;

      const existingDuckIds = new Set(ducksRef.current.map((d) => d.id));
      data.ducks.forEach((d) => {
        if (!existingDuckIds.has(d.id)) {
          ducksRef.current.push({
            id: d.id,
            name: d.name || undefined,
            note: d.note || undefined,
            x: (d.rx ?? 0.5) * w,
            y: (d.ry ?? 0.5) * h,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.7,
            angle: 0,
            duckType: d.duckType,
            accessory: d.accessory,
            isUser: d.isUser,
          });
        }
      });

      const existingBottleIds = new Set(catchItemsRef.current.map((c) => c.id));
      data.bottles.forEach((b) => {
        if (!existingBottleIds.has(b.id)) {
          catchItemsRef.current.push({
            id: b.id,
            kind: 'bottle',
            label: 'Cam Şişe',
            message: b.message,
            rx: b.rx,
            ry: b.ry,
            vx: (Math.random() - 0.5) * 0.00035,
            vy: (Math.random() - 0.5) * 0.00025,
          });
        }
      });
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!newDuckRequest || !canvasRef.current) return;
    const w = canvasRef.current.width || window.innerWidth;
    const h = canvasRef.current.height || window.innerHeight;
    const rx = 0.3 + Math.random() * 0.45;
    const ry = 0.25 + Math.random() * 0.45;
    const spawnX = w * rx;
    const spawnY = h * ry;
    const id = `duck-${newDuckRequest.id}`;

    ducksRef.current.push({
      id,
      name: newDuckRequest.name || undefined,
      note: newDuckRequest.note || undefined,
      x: spawnX,
      y: spawnY,
      vx: (Math.random() - 0.5) * 0.9,
      vy: (Math.random() - 0.5) * 0.8,
      angle: 0,
      duckType: newDuckRequest.duckType,
      accessory: newDuckRequest.accessory,
    });
    ripplesRef.current.push({ x: spawnX, y: spawnY, radius: 14, alpha: 0.85 });

    void postDuck({
      id,
      name: newDuckRequest.name || null,
      note: newDuckRequest.note || null,
      duckType: newDuckRequest.duckType,
      accessory: newDuckRequest.accessory,
      rx,
      ry,
    });
  }, [newDuckRequest]);

  useEffect(() => {
    if (!newLetterRequest || !canvasRef.current) return;
    const rx = 0.35 + Math.random() * 0.4;
    const ry = 0.25 + Math.random() * 0.45;
    const id = `letter-${newLetterRequest.id}`;

    catchItemsRef.current.push({
      id,
      kind: 'bottle',
      label: 'Cam Şişe',
      message: newLetterRequest.text,
      rx,
      ry,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0003,
    });
    ripplesRef.current.push({
      x: rx * (canvasRef.current.width || window.innerWidth),
      y: ry * (canvasRef.current.height || window.innerHeight),
      radius: 14,
      alpha: 0.8,
    });

    void postBottle({
      id,
      message: newLetterRequest.text,
      rx,
      ry,
    });
  }, [newLetterRequest]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const bgImg = loadImage(ASSET_PATHS.bg);

    const duckImages: Record<string, HTMLImageElement> = {
      white: loadImage(ASSET_PATHS.ducks.white),
      yellow: loadImage(ASSET_PATHS.ducks.yellow),
      mallard: loadImage(ASSET_PATHS.ducks.mallard),
      blue: loadImage(ASSET_PATHS.ducks.blue),
      peach: loadImage(ASSET_PATHS.ducks.peach),
    };

    const accessoryImages: Record<Exclude<AccessoryType, 'none'>, HTMLImageElement> = {
      bow_pink: loadImage(ASSET_PATHS.accessories.bow_pink),
      crown: loadImage(ASSET_PATHS.accessories.crown),
      flower: loadImage(ASSET_PATHS.accessories.flower),
      glasses: loadImage(ASSET_PATHS.accessories.glasses),
      hat_beanie: loadImage(ASSET_PATHS.accessories.hat_beanie),
      hat_chef: loadImage(ASSET_PATHS.accessories.hat_chef),
      hat_cowboy: loadImage(ASSET_PATHS.accessories.hat_cowboy),
      hat_frog: loadImage(ASSET_PATHS.accessories.hat_frog),
      hat_straw: loadImage(ASSET_PATHS.accessories.hat_straw),
      scarf_red: loadImage(ASSET_PATHS.accessories.scarf_red),
    };

    const propImages = {
      lilypad1: loadImage(ASSET_PATHS.props.lilypad1),
      lilypadFlower: loadImage(ASSET_PATHS.props.lilypadFlower),
      bottle: loadImage(ASSET_PATHS.props.bottle),
      boat: loadImage(ASSET_PATHS.props.boat),
      rod: loadImage(ASSET_PATHS.props.rod),
      bobber: loadImage(ASSET_PATHS.props.bobber),
    };

    const lilypads = [
      { rx: 0.12, ry: 0.66, size: 95, img: propImages.lilypadFlower, phase: 0 },
      { rx: 0.85, ry: 0.22, size: 85, img: propImages.lilypad1, phase: 1.5 },
      { rx: 0.80, ry: 0.58, size: 105, img: propImages.lilypadFlower, phase: 3.1 },
    ];

    const boat = { rx: 0.29, ry: 0.68, size: 75 };

    let draggedDuck: Duck | null = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    const getDuckAt = (mx: number, my: number): Duck | null => {
      const ducks = ducksRef.current;
      for (let i = ducks.length - 1; i >= 0; i--) {
        const d = ducks[i];
        if (Math.hypot(mx - d.x, my - d.y) <= 52) {
          return d;
        }
      }
      return null;
    };

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const hitDuck = getDuckAt(mx, my);
      if (hitDuck) {
        ducksRef.current = ducksRef.current.filter((item) => item.id !== hitDuck.id);
        ducksRef.current.push(hitDuck);

        draggedDuck = hitDuck;
        dragOffsetX = mx - hitDuck.x;
        dragOffsetY = my - hitDuck.y;
        hitDuck.vx = 0;
        hitDuck.vy = 0;
        ripplesRef.current.push({ x: hitDuck.x, y: hitDuck.y, radius: 14, alpha: 0.8 });
        return;
      }

      if (rodActiveRef.current) {
        rodPulseRef.current = 1;
        const rx = Math.min(Math.max(mx / canvas.width, 0.12), 0.9);
        const ry = Math.min(Math.max(my / canvas.height, 0.12), 0.82);
        bobberRef.current = { rx, ry, cast: true };

        const bx = rx * canvas.width;
        const by = ry * canvas.height;
        ripplesRef.current.push({ x: bx, y: by, radius: 12, alpha: 0.9 });

        const caughtIndex = catchItemsRef.current.findIndex((item) => {
          const ix = item.rx * canvas.width;
          const iy = item.ry * canvas.height;
          return Math.hypot(bx - ix, by - iy) <= 78;
        });

        if (caughtIndex !== -1) {
          const caught = catchItemsRef.current[caughtIndex];
          catchItemsRef.current.splice(caughtIndex, 1);

          if (caught.kind === 'bottle') {
            const remainingBottles = catchItemsRef.current.filter(
              (c) => c.kind === 'bottle' && c.message
            );
            const randomPicked =
              remainingBottles.length > 0
                ? remainingBottles[Math.floor(Math.random() * remainingBottles.length)]
                : null;

            const shownMessage =
              randomPicked?.message ||
              caught.message ||
              FALLBACK_BOTTLE_MESSAGES[Math.floor(Math.random() * FALLBACK_BOTTLE_MESSAGES.length)];

            onCatchRef.current({
              kind: 'bottle',
              label: caught.label,
              message: shownMessage,
            });
          } else {
            onCatchRef.current({
              kind: 'fish',
              label: caught.label,
            });
          }
        }
        return;
      }

      ripplesRef.current.push({ x: mx, y: my, radius: 8, alpha: 0.65 });
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (draggedDuck) {
        draggedDuck.x = mx - dragOffsetX;
        draggedDuck.y = my - dragOffsetY;
        canvas.style.cursor = 'grabbing';
        return;
      }

      if (getDuckAt(mx, my)) {
        canvas.style.cursor = 'grab';
      } else if (rodActiveRef.current) {
        canvas.style.cursor = 'crosshair';
      } else {
        canvas.style.cursor = 'default';
      }
    };

    const handleMouseUp = () => {
      if (draggedDuck) {
        draggedDuck.vx = (Math.random() - 0.5) * 1.1;
        draggedDuck.vy = (Math.random() - 0.5) * 0.9;
        ripplesRef.current.push({ x: draggedDuck.x, y: draggedDuck.y, radius: 16, alpha: 0.8 });
        draggedDuck = null;
        canvas.style.cursor = rodActiveRef.current ? 'crosshair' : 'default';
      }
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    let frameCount = 0;
    let animationId: number;

    const animate = () => {
      frameCount++;
      const t = frameCount * 0.02;
      if (rodPulseRef.current > 0) {
        rodPulseRef.current = Math.max(0, rodPulseRef.current - 0.03);
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isReady(bgImg)) {
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = '#5fa8c4';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      lilypads.forEach((pad) => {
        if (!isReady(pad.img)) return;
        const x = pad.rx * canvas.width;
        const y = pad.ry * canvas.height + Math.sin(t + pad.phase) * 3;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 0.5 + pad.phase) * 0.05);
        ctx.drawImage(pad.img, -pad.size / 2, -pad.size / 2, pad.size, pad.size);
        ctx.restore();
      });

      if (isReady(propImages.boat)) {
        const bx = boat.rx * canvas.width + Math.cos(t * 0.6) * 6;
        const by = boat.ry * canvas.height + Math.sin(t) * 4;
        ctx.drawImage(propImages.boat, bx - boat.size / 2, by - boat.size / 2, boat.size, boat.size);
      }

      catchItemsRef.current.forEach((item, idx) => {
        item.rx += item.vx;
        item.ry += item.vy;
        if (item.rx < 0.25 || item.rx > 0.85) item.vx *= -1;
        if (item.ry < 0.16 || item.ry > 0.78) item.vy *= -1;

        const x = item.rx * canvas.width;
        const y = item.ry * canvas.height + Math.sin(t * 1.2 + idx) * 3;

        if (item.kind === 'bottle' && isReady(propImages.bottle)) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.sin(t + idx) * 0.08);
          ctx.drawImage(propImages.bottle, -32, -32, 64, 64);
          ctx.restore();
        } else {
          const fishAngle = Math.atan2(item.vy, item.vx);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(fishAngle);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-12, 0);
          ctx.lineTo(-20, -6);
          ctx.lineTo(-20, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      });

      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 0.45;
        r.alpha -= 0.008;
        if (r.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ducksRef.current.forEach((duck) => {
        const isBeingDragged = draggedDuck?.id === duck.id;

        if (!isBeingDragged) {
          duck.x += duck.vx;
          duck.y += duck.vy;

          if (duck.x < 70 || duck.x > canvas.width - 70) duck.vx *= -1;
          if (duck.y < 70 || duck.y > canvas.height - 130) duck.vy *= -1;

          if (Math.hypot(duck.vx, duck.vy) > 0.05) {
            duck.angle = Math.atan2(duck.vy, duck.vx) + Math.PI / 2;
          }

          if (frameCount % 42 === 0) {
            ripplesRef.current.push({ x: duck.x, y: duck.y, radius: 14, alpha: 0.42 });
          }
        }

        const scale = isBeingDragged ? 1.15 : 1;
        const img = duckImages[duck.duckType];

        ctx.save();
        ctx.translate(duck.x, duck.y);
        ctx.rotate(duck.angle);
        ctx.scale(scale, scale);

        if (isReady(img)) {
          const size = 88;
          ctx.drawImage(img, -size / 2, -size / 2, size, size);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(0, 0, 18, 24, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        if (duck.accessory !== 'none') {
          const accImg = accessoryImages[duck.accessory];
          if (isReady(accImg)) {
            const isSmall =
              duck.accessory === 'glasses' ||
              duck.accessory === 'bow_pink' ||
              duck.accessory === 'flower';
            const accSize = isSmall ? 38 : 48;
            const accY =
              duck.accessory === 'glasses'
                ? -18
                : duck.accessory === 'bow_pink'
                ? 8
                : duck.accessory === 'flower'
                ? -12
                : -28;
            ctx.drawImage(accImg, -accSize / 2, accY - accSize / 2, accSize, accSize);
          }
        }
        ctx.restore();

        const labelText = duck.isUser ? 'sen' : duck.name;
        if (labelText) {
          ctx.font = 'bold 12px sans-serif';
          const textW = ctx.measureText(labelText).width + 14;
          ctx.fillStyle = duck.isUser ? '#fef9c3' : 'rgba(255, 253, 247, 0.9)';
          ctx.fillRect(duck.x - textW / 2, duck.y + 42, textW, 18);
          ctx.fillStyle = '#1e293b';
          ctx.textAlign = 'center';
          ctx.fillText(labelText, duck.x, duck.y + 55);
        }
      });

      const rodX = canvas.width * 0.24;
      const rodY = canvas.height * 0.87;
      const rodSize = 245;
      const swayAngle =
        Math.sin(t * 1.4) * 0.06 + Math.sin(t * 5) * rodPulseRef.current * 0.15;

      const tipX = rodX + Math.cos(swayAngle - 0.55) * 98;
      const tipY = rodY + Math.sin(swayAngle - 0.55) * 98;

      const bob = bobberRef.current;
      const bobberX = bob.rx * canvas.width;
      const bobberY = bob.ry * canvas.height + Math.sin(t * 2.4) * 4;
      const bobberSize = 56;

      if (rodActiveRef.current || bob.cast) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.quadraticCurveTo(
          (tipX + bobberX) / 2,
          Math.max(tipY, bobberY) + 18,
          bobberX,
          bobberY - 8
        );
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        if (isReady(propImages.bobber)) {
          ctx.drawImage(
            propImages.bobber,
            bobberX - bobberSize / 2,
            bobberY - bobberSize / 2,
            bobberSize,
            bobberSize
          );
        }
      }

      if (isReady(propImages.rod)) {
        ctx.save();
        ctx.translate(rodX, rodY);
        ctx.rotate(swayAngle);
        ctx.drawImage(propImages.rod, -rodSize / 2, -rodSize / 2, rodSize, rodSize);
        ctx.restore();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ display: 'block', width: '100vw', height: '100vh' }} />;
}