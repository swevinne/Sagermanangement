/* Partikelscenen. Varje sektion med data-shape får en egen form, och partiklarna
   flyger mellan formerna när man scrollar. Ren WebGL, inga externa bibliotek. */
(function () {
  const canvas = document.getElementById('scene');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { canvas.remove(); return; }

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const N = innerWidth < 800 ? 9000 : 18000;
  const DUST = Math.floor(N * 0.04);
  const BLUE = [0.2, 0.46, 1], SKY = [0.5, 0.74, 1], GOLD = [1, 0.66, 0.2], WHITE = [1, 1, 1], RED = [1, 0.2, 0.14];

  /* ---------- Hjälpare ---------- */
  const R = Math.random, TAU = Math.PI * 2;
  const pick = (...c) => c[Math.floor(R() * c.length)];
  const rotZ = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
  const rotX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
  // Punkt på en låda, oftast längs kanterna så att formen syns tydligt
  function box(cx, cy, cz, w, h, d, edge) {
    const s = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1];
    const keep = Math.floor(R() * 3);
    for (let i = 0; i < 3; i++) if (edge ? i !== keep : i === keep) s[i] = R() < 0.5 ? -1 : 1;
    return [cx + s[0] * w / 2, cy + s[1] * h / 2, cz + s[2] * d / 2];
  }

  /* ---------- Former: varje funktion ger [position, färg] för en partikel ---------- */
  const shapes = {
    rocket() {
      const k = R(); let p, c;
      if (k < 0.5) {                                   // kropp
        const y = -0.62 + Math.pow(R(), 0.9) * 1.62, a = R() * TAU;
        const r = y > -0.05 ? 0.33 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.05) / 1.05, 2))) : 0.33 - 0.12 * Math.pow((-0.05 - y) / 0.57, 2);
        p = [Math.cos(a) * r, y, Math.sin(a) * r];
        c = y > 0.66 ? pick(GOLD, GOLD, WHITE) : pick(BLUE, BLUE, SKY);
      } else if (k < 0.6) {                            // fönster och band
        const a = R() * TAU;
        if (R() < 0.6) { const r = 0.1 + R() * 0.035; p = [Math.cos(a) * r, 0.3 + Math.sin(a) * r, 0.31]; }
        else p = [Math.cos(a) * 0.335, -0.12 + R() * 0.04, Math.sin(a) * 0.335];
        c = pick(WHITE, GOLD);
      } else if (k < 0.76) {                           // fenor
        const a = Math.floor(R() * 4) * TAU / 4 + 0.4; let u = R(), v = R();
        if (R() < 0.35) u = 1 - R() * 0.06;
        const r = 0.26 + u * 0.36, y = -0.12 - u * 0.42 - v * (0.5 - u * 0.12);
        p = [Math.cos(a) * r, y, Math.sin(a) * r]; c = pick(GOLD, GOLD, WHITE);
      } else {                                         // låga
        const u = Math.pow(R(), 1.5), a = R() * TAU, r = Math.sqrt(R()) * (0.2 * (1 - u) + 0.05 + u * 0.1);
        p = [Math.cos(a) * r, -0.66 - u * 0.95, Math.sin(a) * r]; c = u < 0.25 ? WHITE : pick(GOLD, GOLD, BLUE);
      }
      p[1] += 0.12;
      return [rotZ(p, -Math.PI / 4), c];               // pekar snett uppåt, som pilen i loggan
    },
    plan() {                                           // projektplan i 3D
      const i = Math.floor(R() * 4), b = [[-0.62, 0.66, 0.75], [-0.28, 0.22, 0.85], [0.2, -0.22, 1.05], [0.68, -0.66, 0.62]][i];
      const c = i === 3 ? pick(GOLD, GOLD, WHITE) : pick(BLUE, BLUE, SKY);
      if (R() < 0.1) return [[-1 + Math.floor(R() * 6) * 0.4, (R() * 2 - 1) * 0.95, -0.22], BLUE];
      return [rotX(box(b[0], b[1], 0, b[2], 0.27, 0.34, R() < 0.5), 0.18), c];
    },
    satellite() {
      const k = R(); let p, c;
      if (k < 0.3) { p = box(0, 0, 0, 0.36, 0.5, 0.36, R() < 0.5); c = pick(GOLD, GOLD, WHITE); }
      else if (k < 0.82) {                             // solpaneler med rutnät
        const s = R() < 0.5 ? -1 : 1; let u = R(), v = R();
        if (R() < 0.65) { if (R() < 0.6) u = Math.round(u * 6) / 6; else v = Math.round(v * 3) / 3; }
        p = [s * (0.34 + u * 0.8), (v - 0.5) * 0.5, 0]; c = pick(BLUE, BLUE, SKY);
      } else if (k < 0.86) { p = [(R() * 2 - 1) * 0.36, (R() - 0.5) * 0.03, 0]; c = WHITE; }
      else if (k < 0.97) { const a = R() * TAU, r = Math.sqrt(R()) * 0.27; p = [Math.cos(a) * r, -0.5 + r * r * -1.6 + 0.08, Math.sin(a) * r]; c = pick(WHITE, SKY); }
      else { p = [0, 0.25 + R() * 0.4, 0]; c = GOLD; }
      return [rotZ(rotX(p, 0.55), 0.5), c];
    },
    gears() {
      const big = R() < 0.62, n = big ? 12 : 8, ro = big ? 0.66 : 0.44, ri = ro * 0.42;
      const a0 = R() * TAU, phase = big ? 0 : 0.32, k = R(); let a = a0, r;
      const tooth = Math.cos((a0 + phase) * n) > 0 ? 1 : 0.8;
      if (k < 0.34) r = ro * tooth - R() * 0.012;                          // ytterkant
      else if (k < 0.56) { a = (Math.floor(R() * n * 2) + 0.5) * Math.PI / n - phase; r = ro * (0.8 + R() * 0.2); } // kuggarnas sidor
      else if (k < 0.74) r = ri + R() * 0.014;                             // hålet i mitten
      else r = ri + Math.sqrt(R()) * (ro * tooth - ri);
      const z = R() < 0.85 ? (R() < 0.5 ? -0.1 : 0.1) : (R() - 0.5) * 0.2;
      return [rotX([(big ? -0.32 : 0.62) + Math.cos(a) * r, (big ? 0.22 : -0.36) + Math.sin(a) * r, z], -0.2), big ? pick(BLUE, BLUE, SKY) : pick(GOLD, GOLD, WHITE)];
    },
    globe() {
      const k = R(); let a = R() * TAU, y = R() * 2 - 1, r = 1, c = pick(BLUE, BLUE, SKY);
      if (k < 0.3) y = Math.sin((Math.floor(R() * 9) - 4) * 0.34);
      else if (k < 0.55) a = Math.floor(R() * 14) * TAU / 14;
      else if (k < 0.72) {                             // bågar mellan platser
        const j = Math.floor(R() * 9), t = R(), a0 = j * 2.4, a1 = a0 + 1 + (j % 3) * 0.3, y0 = Math.sin(j * 1.7) * 0.6, y1 = Math.cos(j * 2.3) * 0.6;
        a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t; r = 1 + Math.sin(t * Math.PI) * 0.22; c = pick(GOLD, GOLD, WHITE);
      }
      const q = Math.sqrt(Math.max(0, 1 - y * y));
      return [rotZ([Math.cos(a) * q * r, y * r, Math.sin(a) * q * r], 0.35), c];
    },
    ring() {
      const a = R() * TAU, g = (R() + R() + R() - 1.5) * 0.2, r = 1 + g;
      const warm = 0.5 + 0.5 * Math.cos(a - 0.7);
      return [[Math.cos(a) * r, Math.sin(a) * r, (R() + R() - 1) * 0.2], R() < warm ? pick(GOLD, GOLD, WHITE) : pick(BLUE, BLUE, SKY)];
    },
    mark() {                                           // loggans symbol
      const p = markPoints[Math.floor(R() * markPoints.length)];
      return [[(p[0] + R() / 22 - 3.5) / 3.7, -(p[1] + R() / 22 - 3.5) / 3.7, (R() < 0.7 ? (R() < 0.5 ? -1 : 1) : R() * 2 - 1) * 0.12], p[2] ? pick(RED, RED, RED, GOLD) : pick(WHITE, SKY, SKY)];
    }
  };

  // Läs av loggans två delar till punkter
  const markPoints = [];
  (function () {
    const s = 22, c = document.createElement('canvas'); c.width = c.height = 7 * s;
    const x = c.getContext('2d', { willReadFrequently: true });
    document.querySelectorAll('#mark-frame path, #mark-arrow path').forEach((path, part) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(s, 0, 0, s, 0, 0);
      x.fill(new Path2D(path.getAttribute('d')));
      const d = x.getImageData(0, 0, c.width, c.height).data;
      for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 128) markPoints.push([i / s, j / s, part]);
    });
  })();

  /* ---------- WebGL ---------- */
  const vs = `
    attribute vec3 a, b, ca, cb; attribute vec4 rnd;
    uniform float t, time, burst, aspect, scale, dpr, angA, angB, alpha;
    uniform vec2 off, mouse;
    varying vec3 col; varying float al;
    vec3 spin(vec3 p, float g) { float c = cos(g), s = sin(g); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
    void main() {
      float u = clamp(t * 1.45 - rnd.w * .45, 0., 1.); u = u * u * (3. - 2. * u);
      vec3 p = mix(spin(a, angA), spin(b, angB), u);
      vec3 dir = normalize(rnd.xyz - .5 + .001);
      float out_ = max(4. * u * (1. - u), burst);
      p += dir * out_ * (.25 + rnd.w * 1.15);
      p += .011 * sin(time * (.6 + rnd.xyz) + rnd.yzx * 40.);
      float k = 3.4 / (3.4 - p.z * .9);
      vec2 q = vec2(p.x / aspect, p.y) * k * scale + off;
      vec2 d = (q - mouse) * vec2(aspect, 1.); float m = length(d);
      q += normalize(d + .0001) / vec2(aspect, 1.) * .09 * smoothstep(.3, 0., m);
      gl_Position = vec4(q, 0., 1.);
      gl_PointSize = dpr * k * (1.35 + rnd.x * rnd.x * 2.9) * (.75 + .35 * scale);
      col = mix(ca, cb, u);
      al = alpha * (.62 + .6 * rnd.y) * smoothstep(.55, 1.15, k);
    }`;
  const fs = `
    precision mediump float; varying vec3 col; varying float al;
    void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(col * al * smoothstep(.5, .12, d), 1.); }`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  });
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = {}; ['t', 'time', 'burst', 'aspect', 'scale', 'dpr', 'angA', 'angB', 'alpha', 'off', 'mouse'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const A = {}; ['a', 'b', 'ca', 'cb', 'rnd'].forEach(n => { A[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(A[n]); });
  const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const bind = (attr, buf, size) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 0, 0); };

  const dust = Array.from({ length: DUST }, () => [[(R() - 0.5) * 7, (R() - 0.5) * 4, (R() - 0.5) * 2], pick(BLUE, SKY, WHITE, GOLD)]);
  const built = {};
  function build(name) {
    if (built[name]) return built[name];
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const [p, c] = i < DUST ? dust[i] : shapes[name](); pos.set(p, i * 3); col.set(c, i * 3); }
    return built[name] = { pos: buffer(pos), col: buffer(col) };
  }
  bind(A.rnd, buffer(Float32Array.from({ length: N * 4 }, R)), 4);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(8 / 255, 9 / 255, 12 / 255, 1);

  /* ---------- Scroll: varje sektion håller sin form, mellanrummen är övergångar ---------- */
  const els = [...document.querySelectorAll('[data-shape]')];
  let stops = [], W = 0, H = 0, dpr = 1;
  const num = (el, k, d) => el.dataset[k] === undefined ? d : +el.dataset[k];
  function layout() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const narrow = W <= 860, aspect = canvas.clientWidth / canvas.clientHeight;
    stops = els.map(el => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY, mid = top + r.height / 2;
      const size = num(el, 'size', 0.72);
      return {
        shape: build(el.dataset.shape), spin: el.dataset.shape === 'globe' ? 1 : 0,
        from: Math.min(mid, top + H * 0.5), to: Math.max(mid, top + r.height - H * 0.5),
        x: narrow ? 0 : num(el, 'x', 0), y: narrow ? num(el, 'my', 0.42) : 0,
        size: narrow ? Math.min(num(el, 'msize', size * 0.62), aspect * 0.8) : Math.min(size, aspect * 0.46), alpha: num(el, narrow ? 'malpha' : 'alpha', num(el, 'alpha', 1))
      };
    });
  }
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function target() {
    const s = scrollY + H / 2;
    for (let i = 0; i < stops.length - 1; i++) {
      if (s <= stops[i].to) return i;
      if (s < stops[i + 1].from) return i + (s - stops[i].to) / (stops[i + 1].from - stops[i].to);
    }
    return stops.length - 1;
  }

  /* ---------- Rörelse ---------- */
  let cur = 0, clock = 0, last = 0, intro = calm.matches ? 0 : 1, paused = calm.matches, raf = 0;
  const mouse = [9, 9], aim = [9, 9];
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    aim[0] = e.clientX / W * 2 - 1; aim[1] = 1 - e.clientY / H * 2;
    if (mouse[0] > 5) { mouse[0] = aim[0]; mouse[1] = aim[1]; }
    wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { aim[0] = mouse[0] = 9; wake(); });

  function frame(now) {
    raf = 0;
    const real = Math.min(0.5, (now - last) / 1000 || 0.016), dt = Math.min(0.05, real); last = now;
    if (!paused) clock += dt;
    const goal = target(), gap = goal - cur;
    cur = calm.matches ? Math.round(goal) : cur + gap * Math.min(1, real * 7);
    if (Math.abs(goal - cur) < 0.0005) cur = calm.matches ? cur : goal;
    intro = calm.matches ? 0 : Math.max(0, intro - real / 1.7);
    mouse[0] += (aim[0] - mouse[0]) * 0.15; mouse[1] += (aim[1] - mouse[1]) * 0.15;

    const i = Math.min(stops.length - 2, Math.floor(cur)), A0 = stops[i], B0 = stops[i + 1], t = cur - i, e = ease(t);
    // I mobilen ligger formuläret över raketen: tona ner den när man scrollar vidare
    const fade = W <= 860 && i === stops.length - 2 ? 1 - 0.75 * ease((scrollY + H / 2 - B0.from) / (H * 0.4)) : 1;
    const mix = k => A0[k] + (B0[k] - A0[k]) * e, ang = s => s.spin ? clock * 0.22 : Math.sin(clock * 0.45) * 0.5;
    bind(A.a, A0.shape.pos, 3); bind(A.b, B0.shape.pos, 3); bind(A.ca, A0.shape.col, 3); bind(A.cb, B0.shape.col, 3);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, t); gl.uniform1f(U.time, clock); gl.uniform1f(U.burst, intro * intro * 1.6);
    gl.uniform1f(U.aspect, canvas.width / canvas.height); gl.uniform1f(U.scale, mix('size')); gl.uniform1f(U.dpr, dpr);
    gl.uniform1f(U.angA, ang(A0)); gl.uniform1f(U.angB, ang(B0)); gl.uniform1f(U.alpha, mix('alpha') * fade);
    gl.uniform2f(U.off, mix('x'), mix('y')); gl.uniform2f(U.mouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.POINTS, 0, N);
    if (!paused || Math.abs(goal - cur) > 0.0005 || intro > 0) wake();
  }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }

  layout(); cur = target();
  addEventListener('resize', () => { layout(); wake(); });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('load', () => { layout(); wake(); });
  if (document.fonts) document.fonts.ready.then(() => { layout(); wake(); });
  document.addEventListener('visibilitychange', wake);
  calm.addEventListener('change', () => { paused = calm.matches; wake(); });
  canvas.addEventListener('webglcontextlost', () => { canvas.style.display = 'none'; });
  wake();

  const btn = document.getElementById('pausa');
  const label = () => { btn.textContent = paused ? 'Starta rörelse' : 'Pausa rörelse'; };
  // På små skärmar ligger knappen i menyn så att den inte täcker text
  const small = matchMedia('(max-width: 860px)'), home = btn.parentNode;
  const place = () => (small.matches ? document.querySelector('.nav') : home).append(btn);
  small.addEventListener('change', place); place();
  btn.hidden = false; label();
  btn.addEventListener('click', () => { paused = !paused; label(); wake(); });
})();
