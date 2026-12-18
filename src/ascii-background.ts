// Background of flowing letters (Midjourney-style). Two diagonal waves cross the screen;
// where a wave passes, cells "decode" through random glyphs and glow brighter. A ripple
// follows the mouse. Draws at ~20 fps on the given canvas; returns a stop function.

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789{}[]<>/\\|=+-*#%@$&.:;';
const CW = 11;
const CH = 17;

export function startAsciiBackground(canvas: HTMLCanvasElement, mouse: () => { x: number; y: number }): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const start = performance.now();
  let cols = 0, rows = 0, chars: string[] = [], last = -1, frame = 0;
  const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.ceil(canvas.width / CW);
    rows = Math.ceil(canvas.height / CH);
    chars = Array.from({ length: cols * rows }, rand);
  };

  const draw = () => {
    frame = requestAnimationFrame(draw);
    const t = (performance.now() - start) / 1000;
    const tick = Math.floor(t * 20);
    if (tick === last) return;
    last = tick;
    const m = mouse();
    const mx = (m.x + 1) / 2 * cols, my = (1 - m.y) / 2 * rows;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '13px "Fira Code", monospace';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const w1 = Math.sin(x * 0.09 - y * 0.05 - t * 1.1);
        const w2 = Math.sin(x * 0.04 + y * 0.11 + t * 0.7);
        const d = Math.hypot(x - mx, (y - my) * 1.6);
        const ripple = Math.max(0, 1 - d / 14) * (0.5 + 0.5 * Math.sin(d * 0.9 - t * 6));
        const v = Math.max(0, (w1 + w2) / 2) ** 3 + ripple * 0.8;
        if (v < 0.04) continue;
        const i = y * cols + x;
        if (Math.random() < v * 0.25) chars[i] = rand();
        ctx.fillStyle = 'rgba(184, 198, 217, ' + Math.min(0.55, 0.05 + v * 0.5).toFixed(3) + ')';
        ctx.fillText(chars[i], x * CW, y * CH + 12);
      }
    }
  };

  resize();
  window.addEventListener('resize', resize);
  draw();
  return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
}
