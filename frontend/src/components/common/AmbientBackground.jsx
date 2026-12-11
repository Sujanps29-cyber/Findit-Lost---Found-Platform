import { useEffect, useRef } from 'react';

const COLS = 150;
const ROWS = 80;
const N = COLS * ROWS;

const VS = `#version 300 es
precision highp float;
in vec2 aGrid;
in vec4 aRand;
uniform float uTime, uScroll, uVel, uAspect, uDpr, uIntensity;
uniform vec2 uMouse, uMouseVel;
out vec3 vCol;
out float vAlpha;
out float vGlow;

const float PI = 3.14159265;
const vec3 MIDNIGHT  = vec3(0.22, 0.28, 0.42);
const vec3 PLATINUM  = vec3(0.96, 0.96, 0.98);
const vec3 ELECTRIC  = vec3(0.22, 0.74, 0.97);
const vec3 CHAMPAGNE = vec3(0.83, 0.66, 0.33);
const vec3 VIOLET    = vec3(0.55, 0.36, 0.96);

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float h(float n) {
  return fract(sin(n * 12.9898 + 4.1) * 43758.5453);
}

void form(int c, vec2 gv, vec3 r, out vec3 p, out vec4 tn, out float br, out float sizeMul) {
  float u = gv.x;
  float v = gv.y;
  float u01 = u * 0.5 + 0.5;
  float v01 = v * 0.5 + 0.5;
  float w = r.z;
  float xSpan = 0.56 * uAspect * 5.6;
  tn = vec4(0.0);
  br = 1.0;
  sizeMul = 1.0;

  if (c == 0) {
    // Flowing Midnight Silk-Wave Mesh (Electric Cyan + Champagne + Violet sparks)
    float bandSpread = 1.45 + 0.16 * sin(u * 1.4 - uTime * 0.22);
    float w1 = sin(u * 2.1 - v * 0.6 - uTime * 0.34) * 0.50;
    float w2 = cos(u * 3.0 + v * 0.5 + uTime * 0.24) * 0.20;
    float x = u * xSpan + sin(v * 2.2 + u * 0.8 - uTime * 0.25) * 0.20;
    float y = v * bandSpread + w1 + w2 + u * 0.22;
    float z = cos(u * 2.0 - v * 0.65 - uTime * 0.28) * 0.75;
    vec3 q = vec3(x, y, z);
    q.xz = rot(0.06 * sin(uTime * 0.16)) * q.xz;
    q.yz = rot(-0.18 + 0.04 * cos(uTime * 0.2)) * q.yz;
    p = q;
    float ridge = clamp((w1 + w2) * 0.78 + 0.5, 0.0, 1.0);
    float depthBand = clamp(sin(u * 2.4 - v * 1.5 + uTime * 0.26) * 0.5 + 0.5, 0.0, 1.0);
    vec3 cMix = mix(ELECTRIC, CHAMPAGNE, smoothstep(0.45, 1.0, depthBand) * (1.0 - ridge) * 0.75);
    cMix = mix(cMix, VIOLET, smoothstep(0.62, 1.0, sin(u * 1.9 + v * 2.0 - uTime * 0.2) * 0.5 + 0.5) * 0.36);
    tn = vec4(cMix, 0.58 + ridge * 0.32);
    br = 0.92 + ridge * 1.02;
    sizeMul = 1.15 + ridge * 0.24;
  } else if (c == 1) {
    // Stratified Floating Horizons
    float k = mod(floor(v01 * 80.0), 5.0);
    float subV = (fract(v01 * 16.0) - 0.5) * 0.55;
    float x = u * xSpan * 0.94;
    float y = (k - 2.0) * 0.72 + subV * 0.5 + 0.22 * sin(u * 2.4 + k * 1.3 + uTime * 0.32);
    float z = 1.2 - k * 0.7 + 0.3 * cos(u * 2.0 - uTime * 0.28);
    vec3 q = vec3(x, y, z);
    q.xz = rot(0.22) * q.xz;
    p = q;
    float sweep = mod(uTime * 0.6, 6.0) - (k + 0.5);
    float lit = exp(-sweep * sweep * 1.2);
    tn = vec4(mix(ELECTRIC, PLATINUM, lit), 0.38 + lit * 0.5);
    br = 0.78 + 1.25 * lit;
    sizeMul = 1.12;
  } else {
    // Orbital Recovery Ring (for Auth & Deep Scroll)
    float uAng = u01 * 2.0 * PI + uTime * 0.16;
    float halfTwist = uAng * 0.5;
    float width = v * 0.6;
    float majorR = 1.92;
    vec3 q = vec3(
      (majorR + width * cos(halfTwist)) * cos(uAng),
      (majorR + width * cos(halfTwist)) * sin(uAng),
      width * sin(halfTwist) + (w - 0.5) * 0.1
    );
    q.xz = rot(0.42) * q.xz;
    q.yz = rot(-0.32 + sin(uTime * 0.2) * 0.08) * q.yz;
    p = q;
    float rim = smoothstep(0.25, 0.56, abs(width));
    tn = vec4(mix(CHAMPAGNE, ELECTRIC, 0.45 + 0.35 * sin(uAng + uTime * 0.3)), clamp(rim * 0.85, 0.0, 1.0));
    br = 0.82 + rim * 0.95;
    sizeMul = 1.18;
  }
}

void main() {
  float sc = clamp(uScroll, 0.0, 2.0);
  int c = int(min(floor(sc), 1.0));
  float f = sc - float(c);
  float stg = aRand.w * 0.3;
  float lt = smoothstep(stg, stg + 0.7, f);

  vec3 pA, pB;
  vec4 tA, tB;
  float bA, bB, sA, sB;
  form(c, aGrid, aRand.xyz, pA, tA, bA, sA);
  form(c + 1, aGrid, aRand.xyz, pB, tB, bB, sB);

  vec3 pos = mix(pA, pB, lt);

  vec2 ptrWorld = vec2(uMouse.x * 0.56 * uAspect * 5.2, uMouse.y * 1.8);
  float dist = length(pos.xy - ptrWorld);
  float wake = exp(-dist * dist * 0.85);
  pos.z += wake * 0.5;
  pos.xy += uMouseVel * wake * 0.95;

  float camZ = 5.4;
  float dz = max(camZ - pos.z, 0.85);
  gl_Position = vec4(pos.x / (0.54 * uAspect), pos.y / 0.54, 0.0, dz);

  float depthFade = clamp(1.0 - abs(dz - 5.4) * 0.14, 0.32, 1.0);
  float sMul = mix(sA, sB, lt);
  gl_PointSize = clamp(mix(1.4, 2.4, aRand.z) * sMul * uDpr * depthFade + wake * 1.8 * uDpr, 1.3, 4.2 * uDpr);

  vec3 baseCol = mix(mix(PLATINUM, MIDNIGHT, abs(aGrid.y) * 0.58), ELECTRIC, 0.25 * (0.5 + 0.5 * sin(aGrid.x * 2.2 - uTime * 0.4)));
  float ta = mix(tA.a, tB.a, lt);
  vec3 trgb = (tA.rgb * tA.a * (1.0 - lt) + tB.rgb * tB.a * lt) / max(ta, 1e-4);
  vec3 col = mix(baseCol, trgb, ta);
  col += wake * vec3(0.14, 0.24, 0.34);

  float idxSeed = (aGrid.x + 2.0) * 100.0 + (aGrid.y + 2.0) * 37.0;
  float sp = step(0.993, h(idxSeed));
  float tw = 0.5 + 0.5 * sin(uTime * 2.2 + idxSeed);
  col = mix(col, CHAMPAGNE, sp * tw * 0.65);

  float br = mix(bA, bB, lt) + wake * 0.55 + sp * tw * 0.75;
  float edgeX = smoothstep(1.0, 0.94, abs(aGrid.x));
  float edgeY = smoothstep(1.0, 0.18, abs(aGrid.y));
  float feather = mix(edgeX * edgeY, 1.0, 0.24);
  float shimmer = 0.86 + 0.14 * sin(aGrid.x * 4.2 - uTime * 1.2 + aRand.w * 4.0);

  vAlpha = clamp(feather * depthFade * 0.48 * br * shimmer * uIntensity, 0.0, 0.82);
  vCol = col;
  vGlow = br * 0.35 + wake * 0.4;
}`;

const FS = `#version 300 es
precision highp float;
in vec3 vCol;
in float vAlpha;
in float vGlow;
out vec4 o;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = dot(c, c);
  if (d > 1.0) discard;
  float soft = exp(-d * (2.1 - clamp(vGlow, 0.0, 1.0) * 0.55));
  o = vec4(vCol, vAlpha * soft);
}`;

function initParticleField(canvas, intensityRef, fixedStage) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return undefined;

  const shaders = [];
  const buffers = [];
  const program = gl.createProgram();
  const vao = gl.createVertexArray();

  const release = () => {
    buffers.forEach((b) => gl.deleteBuffer(b));
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    shaders.forEach((s) => gl.deleteShader(s));
  };

  try {
    if (!program || !vao) throw new Error('WebGL allocation failed');
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ]) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Shader allocation failed');
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error('Shader compile failed');
      }
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'aGrid');
    gl.bindAttribLocation(program, 1, 'aRand');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Link failed');
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    const grid = new Float32Array(N * 2);
    const rand = new Float32Array(N * 4);
    let ptr = 0;
    let seed = 0x46494e44;
    const rnd = () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    for (let row = 0; row < ROWS; row += 1) {
      const v = (row / (ROWS - 1)) * 2 - 1;
      for (let col = 0; col < COLS; col += 1) {
        const u = (col / (COLS - 1)) * 2 - 1;
        grid[ptr * 2] = u;
        grid[ptr * 2 + 1] = v;
        rand[ptr * 4] = rnd();
        rand[ptr * 4 + 1] = rnd();
        rand[ptr * 4 + 2] = rnd();
        rand[ptr * 4 + 3] = rnd();
        ptr += 1;
      }
    }

    const bindAttr = (data, loc, size) => {
      const b = gl.createBuffer();
      if (!b) throw new Error('Buffer failed');
      buffers.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bindAttr(grid, 0, 2);
    bindAttr(rand, 1, 4);
  } catch {
    release();
    return undefined;
  }

  const uniformNames = ['uTime', 'uScroll', 'uVel', 'uAspect', 'uDpr', 'uIntensity', 'uMouse', 'uMouseVel'];
  const U = Object.fromEntries(uniformNames.map((n) => [n, gl.getUniformLocation(program, n)]));

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;
  let stopped = false;
  let dpr = 1;
  let width = 1;
  let height = 1;
  let raf = 0;
  let time = 0;
  let scrollTarget = fixedStage ?? 0;
  let scrollSmooth = scrollTarget;
  let mouseTarget = [0, 0];
  let mouse = [0, 0];
  let mouseVel = [0, 0];
  let last = performance.now();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function readScroll() {
    if (typeof fixedStage === 'number') {
      scrollTarget = fixedStage;
      return;
    }
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = Math.max(0, Math.min(2.0, (window.scrollY / maxY) * 2.0));
  }

  function draw(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!reduced) {
      time += dt;
      scrollSmooth += (scrollTarget - scrollSmooth) * (1 - Math.pow(1 - 0.06, dt * 60));
      const nextMouse = [
        mouse[0] + (mouseTarget[0] - mouse[0]) * 0.08,
        mouse[1] + (mouseTarget[1] - mouse[1]) * 0.08,
      ];
      mouseVel = nextMouse.map((val, i) =>
        Math.max(-0.5, Math.min(0.5, ((val - mouse[i]) / Math.max(dt, 1e-3)) * 0.015))
      );
      mouse = nextMouse;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uScroll, scrollSmooth);
    gl.uniform1f(U.uVel, 0);
    gl.uniform1f(U.uAspect, width / height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uIntensity, intensityRef.current);
    gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform2f(U.uMouseVel, mouseVel[0], mouseVel[1]);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function frame(now) {
    raf = 0;
    if (stopped || document.hidden) return;
    draw(now);
    if (!reduced) raf = requestAnimationFrame(frame);
  }

  const onPointerMove = (e) => {
    if (reduced) return;
    mouseTarget = [(e.clientX / width) * 2 - 1, -((e.clientY / height) * 2 - 1)];
  };

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = performance.now();
    if (!document.hidden && !reduced) raf = requestAnimationFrame(frame);
  };

  const onMotion = () => {
    reduced = motion.matches;
    cancelAnimationFrame(raf);
    raf = 0;
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(frame);
  };

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', onMotion);

  resize();
  readScroll();
  if (reduced) draw(last);
  else raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', readScroll);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    motion.removeEventListener('change', onMotion);
    release();
  };
}

function initFloatingWhiteMarks(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let raf = 0;
  let stopped = false;

  const ITEMS = Array.from({ length: 64 }, (_, idx) => {
    const isCross = idx % 4 === 0;
    return {
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00012 - Math.random() * 0.00028, // Gentle upward float
      size: isCross ? 3.5 + Math.random() * 2.5 : 1.0 + Math.random() * 1.9,
      alpha: 0.14 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.6,
      isCross,
      glow: idx % 5 === 0,
    };
  });

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let last = performance.now();
  function draw(now) {
    const dt = Math.min(50, Math.max(0, now - last));
    last = now;
    const t = now * 0.001;

    ctx.clearRect(0, 0, width, height);

    for (const p of ITEMS) {
      if (!reduced) {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
      }
      const px = p.x * width;
      const py = p.y * height;
      const pulse = 0.65 + 0.35 * Math.sin(t * p.speed + p.phase);
      const a = p.alpha * pulse;

      if (p.isCross) {
        // Crisp white '+' calibration mark
        ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 1;
        const arm = p.size;
        ctx.beginPath();
        ctx.moveTo(px - arm, py);
        ctx.lineTo(px + arm, py);
        ctx.moveTo(px, py - arm);
        ctx.lineTo(px, py + arm);
        ctx.stroke();
      } else {
        if (p.glow) {
          const grad = ctx.createRadialGradient(px, py, 0, px, py, p.size * 5.2);
          grad.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(220, 232, 255, ${(a * 0.25).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, a * 1.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(now) {
    raf = 0;
    if (stopped || document.hidden) return;
    draw(now);
    if (!reduced) raf = requestAnimationFrame(loop);
  }

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = performance.now();
    if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
  };

  const onMotion = () => {
    reduced = motion.matches;
    cancelAnimationFrame(raf);
    raf = 0;
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(loop);
  };

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', onMotion);

  resize();
  if (reduced) draw(last);
  else raf = requestAnimationFrame(loop);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    motion.removeEventListener('change', onMotion);
  };
}

export const AmbientBackground = ({ variant = 'default' }) => {
  const canvasRef = useRef(null);
  const marksCanvasRef = useRef(null);
  const intensity = variant === 'landing' ? 0.92 : variant === 'auth' ? 0.78 : 0.42;
  const fixedStage = variant === 'landing' ? undefined : variant === 'auth' ? 2 : 0;
  const intensityRef = useRef(intensity);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const marksCanvas = marksCanvasRef.current;
    if (!canvas) return undefined;
    let cleanup;
    let cleanupMarks;
    const id = requestAnimationFrame(() => {
      cleanup = initParticleField(canvas, intensityRef, fixedStage);
      if (marksCanvas) cleanupMarks = initFloatingWhiteMarks(marksCanvas);
    });
    return () => {
      cancelAnimationFrame(id);
      cleanup?.();
      cleanupMarks?.();
    };
  }, [fixedStage]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black"
    >
      {/* Interactive GPU Silk-Wave Particle Field */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-75" />

      {/* Floating White Glowing Dots & '+' Calibration Marks */}
      <canvas ref={marksCanvasRef} className="absolute inset-0 h-full w-full" />

      {/* Pure Pitch-Black Radial Lighting Depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'auth'
              ? 'radial-gradient(circle at 22% 28%, rgba(30, 58, 138, 0.14) 0%, rgba(0, 0, 0, 0) 68%)'
              : variant === 'landing'
              ? 'radial-gradient(circle at 50% 15%, rgba(56, 189, 248, 0.08) 0%, rgba(0, 0, 0, 0) 66%)'
              : 'radial-gradient(circle at 72% 16%, rgba(255, 255, 255, 0.04) 0%, rgba(56, 189, 248, 0.04) 32%, rgba(0, 0, 0, 0) 70%)',
        }}
      />

      {/* Crisp Dot-Matrix Overlay */}
      <div className="kw-grid absolute inset-0 opacity-60" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 50%, rgba(0, 0, 0, 0.72) 100%)',
        }}
      />
    </div>
  );
};
