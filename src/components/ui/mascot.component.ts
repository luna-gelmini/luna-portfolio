import { Component, ElementRef, AfterViewInit, OnDestroy, inject, Input, HostListener } from '@angular/core';

@Component({
  selector: 'app-mascot',
  standalone: true,
  template: `
    <div class="stage" [class.reading]="mode === 'poetry'">
      <canvas width="768" height="768" aria-hidden="true"></canvas>
      <button [class.side]="mode === 'vpm'" [class.shop]="mode === 'store'" [disabled]="motion.matches" aria-label="Boop Luna" (click)="boop()" (pointerenter)="hoverStart()" (pointerleave)="hoverEnd()"></button>
      <section aria-label="Luna" (pointerenter)="pointAt()">
        <small>~/luna.md</small>
        <strong>hi, i'm Luna.</strong>
        <div><a href="/store">commissions</a> · <a href="/vpm">tools</a></div>
      </section>
      <canvas width="768" height="768" aria-hidden="true"></canvas>
    </div>
  `,
  styles: [`
    :host(.blocked) canvas {visibility:hidden}
    :host {display:grid;place-items:end;container-type:size;min-width:0;min-height:0}
    .stage {position:relative;width:min(100cqw,107cqh);aspect-ratio:1/.927;container-type:inline-size}
    button {position:absolute;top:13%;left:34%;width:28%;height:33%;border-radius:50%;cursor:pointer;background:transparent}
    :host(.dock) {display:none}
    @media(min-width:1100px) and (min-height:650px) {
      :host(.dock) {display:block;position:absolute;left:0;top:-8px;width:clamp(350px,31vw,460px);height:auto;aspect-ratio:1/.927;pointer-events:none}
      :host(.dock) .stage {width:100%;transform:translate(-29.2%,-50.16%)}
      :host(.dock) .stage.side {transform:translate(-62.85%,-51%)}
      :host(.dock) section {display:none}
      :host(.dock) canvas:first-child {clip-path:polygon(0 0,100% 0,100% 46.5%,29.2% 46.5%,29.2% 93%,0 93%)}
      :host(.dock) button {pointer-events:auto}
    }
    :host(:not(.dock)) .stage:not(.reading) {overflow:clip}
    :host(:not(.dock)) .stage:not(.reading) canvas {scale:1.19;transform-origin:29.2% 46.5%}
    :host(:not(.dock)) button {left:37%;top:7%;width:33%;height:38%}
    .reading section, .reading canvas:last-child {display:none}
    .reading {overflow:hidden}
    .reading canvas {mask-image:linear-gradient(black 72%, transparent 90%)}
    @media all {
      :host(.dock.lounging) {display:block;position:absolute;pointer-events:none;height:auto}
      :host(.dock.lounging) .stage {width:100%}
      :host(.dock.lounging) section {display:none}
      :host(.dock.lounging) button {pointer-events:auto}
    }
    :host(.lounging) {left:0;top:-6px;width:min(74%,580px);aspect-ratio:2.5}
    :host(.lounging) .stage {aspect-ratio:2.5;transform:translateY(-100%)}
    :host(.lounging) .stage canvas:first-child {clip-path:none}
    :host(.lounging) canvas:last-child {display:none}
    button.shop {left:16%;top:35%;width:26%;height:55%}
    button.side {left:8%;top:28%}
    .stage.rest canvas:first-child {clip-path:inset(0 0 53.5% 0)}
    .stage.rest canvas:last-child {clip-path:inset(46.5% 22% 53.5% 29.2%)}
    .stage.side canvas:first-child {mask-image:linear-gradient(black 79%,transparent 90%)}
    .stage.side canvas:last-child {display:none}
    .stage.side canvas:first-child {clip-path:polygon(0 0,100% 0,100% 47.28%,62.85% 47.28%,62.85% 100%,0 100%)}
    :host(.guest) .stage {width:100%}
    :host(.guest) canvas:first-child {mask-image:linear-gradient(black 78%,transparent 92%)}
    button:disabled {cursor:default}
    @media(prefers-reduced-motion:no-preference){
      :host(.depart) {position:fixed;inset:var(--slot);z-index:100;pointer-events:none;animation:depart .39s both}
      :host(.depart) .stage {overflow:hidden}
      :host(.depart) canvas:first-child {animation:hide .31s cubic-bezier(.55,0,.65,1) forwards}
      :host(.depart) canvas:last-child {animation:release .13s ease-in forwards}
      @keyframes release {to {transform:translate(-3%,-4%);opacity:0}}
      @keyframes hide {20% {transform:translateY(-2%)} to {transform:translate(24%,47%)}}
      @keyframes depart {0%,63% {opacity:1} to {opacity:0;transform:translateY(16px)}}
    }
    canvas {filter:brightness(1.035) contrast(.91) saturate(1.16) drop-shadow(0 0 2px #b8d8ff38);position:absolute;inset:0 auto auto 0;width:100%;pointer-events:none}
    canvas:last-child {clip-path:inset(46.5% 0 7.3% 29.2%)}
    section {position:absolute;inset:50.16% 0 0 29.2%;background:#0a0d12;border:1px solid #8597b0;
      display:flex;flex-direction:column;justify-content:center;padding:4% 2% 0 8%;font:clamp(11px,4cqw,16px)/1.8 "Fira Code",monospace}
    small {position:absolute;right:4%;top:0;transform:translateY(-50%);background:#0a0d12;padding:0 .5em}
    strong {color:#e3eaf3;font-size:1.2em}
    a {text-decoration:underline;text-underline-offset:3px}
    a:hover {background:#cdd8e6;color:#11151c}
    @container (width < 245px) {section {line-height:1.3} small {display:none}}
  `]
})
export class MascotComponent implements AfterViewInit, OnDestroy {
  @Input() mode = 'desktop';
  private host = inject(ElementRef<HTMLElement>);
  protected motion = matchMedia('(prefers-reduced-motion: reduce)');
  private video = document.createElement('video');
  private state = '';
  private get pose() {
    return this.mode === 'desktop' ? 'luna' : this.mode;
  }
  private timer = 0;
  private pointer?: {x: number; y: number};
  private gazeX = 0;
  private gazeY = 0;
  private lastFrame = 0;
  private eye = document.createElement('canvas');
  private frame = 0;
  private revision = 0;
  private visible = false;
  private observer = new IntersectionObserver(([entry]) => {
    if (this.visible === entry.isIntersecting) return;
    this.visible = entry.isIntersecting;
    this.sync();
  });

  private size = new ResizeObserver(() => {
    const el = this.host.nativeElement;
    if (this.mode !== 'desktop' || el.classList.contains('depart')) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--slot', [r.top,innerWidth-r.right,innerHeight-r.bottom,r.left]
      .map(n=>n+'px').join(' '));
  });

  ngAfterViewInit() {
    this.size.observe(this.host.nativeElement);
    this.eye.width = 36;
    this.eye.height = 24;
    this.video.muted = true;
    this.video.playsInline = true;
    this.observer.observe(this.host.nativeElement);
    this.motion.addEventListener('change',this.sync);
  }

  @HostListener('document:pointerleave')
  @HostListener('window:blur')
  release() { this.pointer = undefined; }

  private follow(ctx: CanvasRenderingContext2D, time: number, now: number) {
    if (time < 1 || this.motion.matches) return;
    const f = time * 30;
    if (f > 150) time = (300 - f) / 30;
    const dt = Math.min(80, now - this.lastFrame);
    this.lastFrame = now;
    const phase = (time - 1.2) * Math.PI * 2 / 3;
    const bob = Math.sin(phase);
    const cx = 214 + bob;
    const cy = 125 - 1.2 * bob;
    if (!this.pointer && Math.hypot(this.gazeX,this.gazeY) < .05) return;
    const r = ctx.canvas.getBoundingClientRect();
    if (!r.width) return;
    const x = this.pointer ? (this.pointer.x - r.left) * 480 / r.width - cx : 0;
    const y = this.pointer ? (this.pointer.y - r.top) * 480 / r.height - cy : 0;
    const distance = Math.hypot(x,y,210);
    const ease = 1 - Math.exp(-dt / 74);
    this.gazeX += (2.9 * x / distance - this.gazeX) * ease;
    this.gazeY += (1.8 * y / distance - this.gazeY) * ease;

    const open = Math.max(0, Math.min(1, (Math.abs(time * 30 - 33.5) - 4) / 3));
    const strength = open * Math.max(0, Math.min(1,(time-1.3)*5));
    if (!strength || Math.hypot(this.gazeX,this.gazeY) < .05) return;
    const patch = this.eye.getContext('2d')!;
    for (const side of [-1,1]) {
      const px = cx + side * 16;
      const py = cy + side * 5;
      patch.setTransform(2,0,0,2,18,12);
      patch.clearRect(-9,-6,18,12);
      const vs = (this.video.videoWidth || 480) / 480;
      patch.drawImage(this.video,-px+this.gazeX,-py+this.gazeY,this.video.videoWidth / vs,this.video.videoHeight / vs);
      patch.globalCompositeOperation = 'destination-in';
      patch.rotate(.32);
      patch.scale(7,3.8);
      const mask = patch.createRadialGradient(0,0,.49,0,0,1);
      mask.addColorStop(0,'white');
      mask.addColorStop(1,'transparent');
      patch.fillStyle = mask;
      patch.fillRect(-3,-3,6,6);
      patch.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = strength;
      ctx.drawImage(this.eye,px-9,py-6,18,12);
      ctx.globalAlpha = 1;
    }
  }

  private paint(source: CanvasImageSource, time = 0, now = 0) {
    const stage = this.host.nativeElement.querySelector('.stage')!;
    if (this.mode === 'store') {
      const canvas = stage.querySelector('canvas')!;
      if (canvas.width !== 800) {
        canvas.width = 800;
        canvas.height = 320;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.clearRect(0,0,800,320);
      if (this.packedNow && source === this.video) {
        ctx.drawImage(source,0,0,800,320,0,0,800,320);
        this.applyMask(ctx, source, 0, 320, 800, 320, 800, 320);
      } else ctx.drawImage(source,0,0,800,320);
      this.blend(ctx, 0, now);
      this.serialize(ctx, 800, 320);
      return;
    }
    const resting = this.state === 'nap';
    stage.classList.toggle('rest',resting);
    stage.classList.toggle('side',this.mode === 'vpm');
    this.host.nativeElement.querySelectorAll('canvas').forEach((canvas,i) => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const src = source as HTMLVideoElement & HTMLImageElement;
      const sw = src.videoWidth || src.naturalWidth || 480;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,768,768);
      ctx.setTransform(1.6,0,0,1.6,0,0);
      ctx.drawImage(source,0,i*sw,sw,sw,0,0,480,480);
      if (this.packedNow && source === this.video) {
        ctx.setTransform(1,0,0,1,0,0);
        this.applyMask(ctx, source, i * sw / 2, 2 * sw, sw / 2, sw / 2, 768, 768);
        ctx.setTransform(1.6,0,0,1.6,0,0);
      }
      if (!i && this.pose === 'luna' && (this.state === 'idle' || this.state === 'enter')) this.follow(ctx,time,now);
      ctx.setTransform(1,0,0,1,0,0);
      this.blend(ctx, i, now);
      this.serialize(ctx, 768, 768);
    });
  }

  private serialStart = 0;

  private serialize(ctx: CanvasRenderingContext2D, w: number, h: number) {
    if (this.motion.matches) return;
    const now = performance.now();
    if (!this.serialStart) this.serialStart = now;
    const p = (now - this.serialStart) / 1500;
    if (p >= 1.05) {
      if (!this.glitchAt) this.glitchAt = now + 6000 + Math.random() * 12000;
      const g = (now - this.glitchAt) / 650;
      if (g < 0) return;
      if (g >= 1) { this.glitchAt = 0; this.glitchBand = null; return; }
      if (!this.glitchBand) {
        const d = ctx.getImageData(0, 0, w, h).data;
        let top = -1, bottom = 0;
        for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) if (d[(y * w + x) * 4 + 3] > 40) { if (top < 0) top = y; bottom = y; break; }
        if (top < 0) return;
        const bh = .06 + Math.random() * .12, t = top / h, span = Math.max(0, (bottom - top) / h - bh);
        this.glitchBand = [t + Math.random() * span, bh];
      }
      return this.glitch(ctx, w, h, g, now);
    }
    const k = w === 768 ? 1.6 : 1, cw = Math.round(8 * k), ch = Math.round(12 * k);
    const data = ctx.getImageData(0, 0, w, h).data;
    const chars = '01<>/{}*#$%&=+;:~';
    ctx.font = `${Math.round(11 * k)}px "Fira Code", monospace`;
    ctx.textBaseline = 'top';
    for (let y = 0; y < h; y += ch)
      for (let x = 0; x < w; x += cw) {
        const i = ((y + ch / 2) * w + x + cw / 2) * 4;
        const a = data[i + 3];
        if (a < 40) continue;
        const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const noise = seed - Math.floor(seed);
        const at = (w > h ? x / w : y / h) * .55 + noise * .45;
        if (p > at + .12) continue;
        ctx.clearRect(x, y, cw, ch);
        if (p < at - .25) continue;
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        const tone = 150 + lum * .4;
        ctx.fillStyle = `rgba(${tone},${tone + 12},${tone + 30},${Math.min(1, (p - at + .25) / .25)})`;
        ctx.fillText(chars[Math.floor(noise * 997 + now / 70) % chars.length], x, y);
      }
  }

  private glitchAt = 0;
  private glitchBand: number[] | null = null;

  private glitch(ctx: CanvasRenderingContext2D, w: number, h: number, g: number, now: number) {
    const [b0, bh] = this.glitchBand!;
    const k = w === 768 ? 1.6 : 1, cw = Math.round(8 * k), ch = Math.round(12 * k), chars = '01<>/{}*#$%&=+;:~';
    const data = ctx.getImageData(0, 0, w, h).data;
    ctx.font = `${Math.round(11 * k)}px "Fira Code", monospace`;
    ctx.textBaseline = 'top';
    const shift = Math.round((Math.random() - .5) * 10 * (1 - g));
    for (let y = 0; y < h; y += ch) {
      const v = y / h;
      if (v < b0 || v > b0 + bh) continue;
      for (let x = 0; x < w; x += cw) {
        const i = ((y + ch / 2) * w + x + cw / 2) * 4;
        if (data[i + 3] < 40) continue;
        const seed = Math.sin(x * 4.1 + y * 9.7) * 43758.5453;
        if (seed - Math.floor(seed) < g * 1.1) continue;
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3, tone = 150 + lum * .4;
        ctx.clearRect(x, y, cw, ch);
        ctx.fillStyle = `rgb(${tone},${tone + 12},${tone + 30})`;
        ctx.fillText(chars[Math.floor(Math.abs(seed) + now / 60) % chars.length], x + shift, y);
      }
    }
  }

  private still(name: string) {
    const id = ++this.revision;
    this.video.pause();
    this.state = name;
    const image = new Image();
    image.onload = () => {
      if (id !== this.revision) return;
      const start = performance.now();
      const step = () => {
        if (id !== this.revision) return;
        this.paint(image);
        if (performance.now() - start < 1700) requestAnimationFrame(step);
      };
      step();
    };
    image.src = '/mascot/' + name + '.webp';
  }

  private narrow = matchMedia('(max-width: 699px)');

  private packed = /firefox/i.test(navigator.userAgent);
  private packedNow = false;
  private static readonly PACKED = new Set(['luna', 'boop', 'shy', 'point', 'store', 'vpm']);
  private mask = document.createElement('canvas');

  private applyMask(ctx: CanvasRenderingContext2D, src: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
    if (this.mask.width !== w || this.mask.height !== h) { this.mask.width = w; this.mask.height = h; }
    const m = this.mask.getContext('2d', { willReadFrequently: true })!;
    m.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    const img = m.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; }
    m.putImageData(img, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(this.mask, 0, 0, w, h);
    ctx.restore();
  }

  private snaps: HTMLCanvasElement[] = [];
  private fadeStart = -1;

  private snapshot() {
    this.snaps = [...this.host.nativeElement.querySelectorAll('canvas')].map(c => {
      const copy = document.createElement('canvas');
      copy.width = c.width; copy.height = c.height;
      copy.getContext('2d')!.drawImage(c, 0, 0);
      return copy;
    });
    this.fadeStart = 0;
  }

  private blend(ctx: CanvasRenderingContext2D, i: number, now: number) {
    if (this.fadeStart < 0 || !this.snaps[i]) return;
    if (!this.fadeStart) this.fadeStart = now;
    const t = (now - this.fadeStart) / 260;
    if (t >= 1) { this.fadeStart = -1; this.snaps = []; return; }
    ctx.save();
    ctx.globalAlpha = 1 - t * t * (3 - 2 * t);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(this.snaps[i], 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 1 - t * t * (3 - 2 * t);
    ctx.drawImage(this.snaps[i], 0, 0);
    ctx.restore();
  }

  private play(name: string) {
    if (name === 'enter') this.serialStart = 0;
    if (this.mode === 'store' && this.narrow.matches) {
      if (name === 'enter' || this.state !== 'store') this.still('store');
      return;
    }
    if (!this.visible || this.motion.matches || document.hidden || this.state === 'fallback') return;
    const v = this.video;
    const wanted = name === 'wave' && this.pose !== 'luna' ? this.pose + '-wave' : name === 'idle' || name === 'enter' ? this.pose : name;
    if (this.packed && !MascotComponent.PACKED.has(wanted)) { if (name === 'enter' || name === 'idle') this.still(this.pose); return; }
    if (name !== 'enter' && this.state !== 'fallback') this.snapshot();
    const id = ++this.revision;
    this.state = name;
    const fail = (e?: unknown) => {
      if(id !== this.revision) return;
      if ((e as DOMException)?.name === 'NotAllowedError') {
        const el = this.host.nativeElement;
        el.classList.add('blocked');
        this.state = '';
        const retry = () => { removeEventListener('pointerdown', retry); removeEventListener('keydown', retry); el.classList.remove('blocked'); if (this.visible && !document.hidden) this.play('enter'); };
        addEventListener('pointerdown', retry, { once: true });
        addEventListener('keydown', retry, { once: true });
        return;
      }
      this.still(name === 'nap' ? 'nap' : this.pose);
      if(name !== 'nap') this.state = 'fallback';
    };
    if(!v.canPlayType('video/webm; codecs="vp9"') || !v.requestVideoFrameCallback) return fail();
    v.cancelVideoFrameCallback(this.frame);
    const draw: VideoFrameRequestCallback = (now, frame) => {
      if(id !== this.revision) return;
      if (name !== 'idle' || frame.mediaTime >= loopStart - .017) this.paint(v,frame.mediaTime,now);
      if (v.playbackRate !== 1 && frame.mediaTime >= loopStart) v.playbackRate = 1;
      this.frame = v.requestVideoFrameCallback(draw);
    };
    v.onerror = () => fail();
    const looping = name === 'idle' || name === 'enter' || name === 'nap';
    const clip = name === 'wave' && this.pose !== 'luna' ? this.pose + '-wave'
      : name === 'idle' || name === 'enter' ? this.pose : name;
    const native = clip === 'store' || clip === 'vpm';
    const loopStart = native ? 0 : clip === 'luna' ? 2 : clip === 'nap' ? 5 / 30 : 25 / 30;
    v.loop = native && looping;
    if (native && looping) this.state = 'idle';
    v.onended = () => {
      if(id !== this.revision) return;
      if(name === 'sleep') return this.play('nap');
      if(!looping) return this.play('idle');
      if(name !== 'nap') this.state = 'idle';
      v.currentTime = loopStart;
      void v.play().catch(fail);
    };
    this.packedNow = this.packed;
    v.src = '/mascot/' + clip + (this.packed ? '-p' : '') + '.webm';
    v.playbackRate = name === 'enter' && clip === 'luna' ? .6 : 1;
    if(name === 'idle') v.currentTime = loopStart;
    this.frame = v.requestVideoFrameCallback(draw);
    void v.play().catch(fail);
  }

  @HostListener('document:visibilitychange')
  visibility() { this.sync(); }

  private sync = () => {
    clearTimeout(this.timer);
    if(!this.visible || document.hidden) {
      this.release();
      this.video.pause();
      return;
    }
    if(this.motion.matches) return this.still(this.pose);
    if (this.video.src && !this.video.ended && this.state !== 'fallback' && this.state !== this.pose) {
      const id = this.revision;
      void this.video.play().catch(() => {
        if (id === this.revision && this.visible && !document.hidden) this.still(this.pose);
      });
    } else {
      this.play(this.state ? 'idle' : 'enter');
    }
    this.armSleep();
  };

  private armSleep = () => {
    if (this.mode !== 'desktop') return;
    if (!this.idleTimer) this.armIdle();
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.play('sleep'), 60000);
  };

  @HostListener('document:keydown')
  @HostListener('document:pointerdown')
  @HostListener('document:pointermove', ['$event'])
  active(event?: PointerEvent) {
    if(document.hidden || !this.visible || this.motion.matches || this.mode === 'poetry' || this.state === 'fallback') return;
    this.armSleep();
    if(this.state === 'nap' || this.state === 'sleep') return this.play('wake');
    if (event && event.pointerType !== 'touch') {
      this.pointer = {x:event.clientX,y:event.clientY};
    }
  }

  wave() {
    if (this.state === 'idle' || this.state === 'enter') this.play('wave');
  }

  private hoverTimer = 0;
  private idleTimer = 0;
  private react(name: string) {
    if (this.pose !== 'luna' || this.mode !== 'desktop') return this.wave();
    if (this.state === 'idle' || this.state === 'enter') this.play(name);
  }
  boop() {
    this.react('boop');
  }
  hoverStart() {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = window.setTimeout(() => this.react('shy'), 1400);
  }
  hoverEnd() { clearTimeout(this.hoverTimer); }
  pointAt() { this.react('point'); }
  private armIdle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.visible && !document.hidden && !this.motion.matches) this.react('point');
      this.armIdle();
    }, 18000 + Math.random() * 22000);
  }

  @HostListener('window:luna-cheer')
  cheer() { this.wave(); }

  @HostListener('window:luna-drag')
  duck() { if(this.mode === 'desktop' && this.state === 'idle') this.play('duck'); }

  ngOnDestroy() {
    this.revision++;
    clearTimeout(this.timer);
    clearTimeout(this.hoverTimer);
    clearTimeout(this.idleTimer);
    this.release();
    this.size.disconnect();
    this.observer.disconnect();
    this.motion.removeEventListener('change',this.sync);
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
  }
}
