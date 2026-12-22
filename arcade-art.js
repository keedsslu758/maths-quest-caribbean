(() => {
  'use strict';

  const W = 800;
  const H = 420;
  const cache = new Map();

  function grad(c, x, y, X, Y, stops) {
    const g = c.createLinearGradient(x, y, X, Y);
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }

  function rgrad(c, x0, y0, r0, x1, y1, r1, stops) {
    const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1);
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }

  function ellipse(c, x, y, rx, ry, fill, stroke, lw) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw || 1.5;
      c.stroke();
    }
  }

  function path(c, pts, fill, stroke, lw) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw || 1.5;
      c.stroke();
    }
  }

  function rect(c, x, y, w, h, r, fill, stroke, lw) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw || 1.5;
      c.stroke();
    }
  }

  function rng(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  /* Realistic curved segmented coconut palm with feathered fronds & coconuts */
  function palm(c, x, y, h, lean = 1) {
    c.save();
    c.translate(x, y);

    const topX = lean * h * 0.14;
    const topY = -h;

    // Ground shadow
    ellipse(c, lean * 12, 4, h * 0.22, h * 0.05, 'rgba(20, 35, 25, 0.22)');

    // Curved trunk with bark rings
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const bx0 = lean * h * 0.14 * Math.pow(t0, 1.5) - lean * h * 0.04 * Math.sin(t0 * Math.PI);
      const by0 = -h * t0;
      const bx1 = lean * h * 0.14 * Math.pow(t1, 1.5) - lean * h * 0.04 * Math.sin(t1 * Math.PI);
      const by1 = -h * t1;
      const w0 = h * (0.068 - t0 * 0.036);
      const w1 = h * (0.068 - t1 * 0.036);

      c.fillStyle = grad(c, bx0 - w0, by0, bx0 + w0, by0, ['#553624', '#8e6244', '#4a2e1d']);
      c.beginPath();
      c.moveTo(bx0 - w0 * 0.5, by0);
      c.lineTo(bx0 + w0 * 0.5, by0);
      c.lineTo(bx1 + w1 * 0.5, by1);
      c.lineTo(bx1 - w1 * 0.5, by1);
      c.closePath();
      c.fill();
    }

    // Coconuts cluster
    for (const [cx, cy] of [[-5, 6], [4, 7], [0, 11]]) {
      ellipse(c, topX + cx, topY + cy, h * 0.038, h * 0.042, rgrad(c, topX + cx - 2, topY + cy - 2, 1, topX + cx, topY + cy, h * 0.045, ['#8d6437', '#583b1c', '#33200d']));
    }

    // Feathered drooping fronds
    const frondAngles = [-2.55, -2.05, -1.5, -0.85, -0.35, 0.2, 0.72, 2.85];
    frondAngles.forEach((ang, idx) => {
      c.save();
      c.translate(topX, topY);
      c.rotate(ang);
      const len = h * (idx % 2 ? 0.56 : 0.48);

      // Central spine
      c.strokeStyle = idx % 2 ? '#5d8e3e' : '#4a7a33';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(len * 0.55, -len * 0.14, len, len * 0.18);
      c.stroke();

      // Leaflets along spine
      for (let f = 0.12; f < 0.98; f += 0.065) {
        const sx = len * f;
        const sy = -len * 0.14 * 2 * f * (1 - f) + len * 0.18 * f * f;
        const leafLen = len * 0.22 * Math.sin(f * Math.PI);
        c.fillStyle = idx % 2
          ? (f > 0.5 ? '#3d994e' : '#2b7a40')
          : (f > 0.5 ? '#2f8245' : '#1e6336');
        c.beginPath();
        c.moveTo(sx, sy);
        c.quadraticCurveTo(sx + 5, sy + leafLen * 0.55, sx - 2, sy + leafLen);
        c.quadraticCurveTo(sx - 2, sy + leafLen * 0.45, sx, sy);
        c.fill();
      }
      c.restore();
    });

    c.restore();
  }

  /* Volumetric soft cumulus cloud */
  function cloud(c, x, y, s) {
    c.save();
    c.translate(x, y);
    const puffs = [
      [-32 * s, 4 * s, 22 * s, 11 * s],
      [-10 * s, -4 * s, 28 * s, 15 * s],
      [18 * s, -2 * s, 25 * s, 13 * s],
      [38 * s, 5 * s, 18 * s, 9 * s]
    ];
    for (const [px, py, rx, ry] of puffs) {
      ellipse(c, px, py + 4 * s, rx, ry, 'rgba(182, 215, 232, 0.45)');
      ellipse(c, px, py, rx, ry, rgrad(c, px - rx * 0.2, py - ry * 0.4, 2, px, py, rx, ['#ffffff', '#f3fbff', '#d9eef7']));
    }
    c.restore();
  }

  /* Textured Piton-style volcanic peak with sunlight & atmospheric haze */
  function piton(c, x, peakY, baseW) {
    const baseY = 292;
    const pts = [
      [x - baseW, baseY],
      [x - baseW * 0.62, baseY - (baseY - peakY) * 0.42],
      [x - baseW * 0.2, peakY + 34],
      [x, peakY],
      [x + baseW * 0.16, peakY + 26],
      [x + baseW * 0.58, baseY - (baseY - peakY) * 0.36],
      [x + baseW, baseY]
    ];
    path(c, pts, grad(c, x - baseW, peakY, x + baseW, baseY, ['#4d9c73', '#2d7258', '#15443c']));

    // Sunlit left ridge
    path(c, [
      [x - baseW * 0.55, baseY - (baseY - peakY) * 0.44],
      [x - baseW * 0.2, peakY + 34],
      [x, peakY],
      [x - baseW * 0.06, baseY - 20],
      [x - baseW * 0.48, baseY]
    ], 'rgba(148, 224, 168, 0.22)');

    // Deep shadow face on right
    path(c, [
      [x, peakY],
      [x + baseW * 0.16, peakY + 26],
      [x + baseW * 0.58, baseY - (baseY - peakY) * 0.36],
      [x + baseW, baseY],
      [x + baseW * 0.14, baseY]
    ], 'rgba(10, 36, 40, 0.32)');
  }

  function backdrop(m, scale) {
    const key = m + ':' + scale;
    if (cache.has(key)) return cache.get(key);
    // Bound canvas memory when switching games or changing quality.
    if (cache.size >= 3) cache.delete(cache.keys().next().value);

    const b = document.createElement('canvas');
    b.width = Math.round(W * scale);
    b.height = Math.round(H * scale);
    const c = b.getContext('2d');
    c.scale(b.width / W, b.height / H);
    const r = rng(42);

    /* ---- SPACE / BLAST ---- */
    if (m === 'space' || m === 'blast') {
      c.fillStyle = grad(c, 0, 0, W, H, ['#03081a', '#132046', '#0b0e24']);
      c.fillRect(0, 0, W, H);

      // Rich layered nebulae
      for (let i = 0; i < 16; i++) {
        const x = r() * W;
        const y = r() * H;
        const rad = 90 + r() * 110;
        const g = c.createRadialGradient(x, y, 0, x, y, rad);
        const col = i % 3 === 0 ? 'rgba(125, 68, 198, 0.18)' : i % 3 === 1 ? 'rgba(32, 165, 206, 0.18)' : 'rgba(232, 118, 92, 0.10)';
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }

      // Crisp multi-scale starfield with subtle diffraction flares
      for (let i = 0; i < 240; i++) {
        const x = r() * W;
        const y = r() * H;
        const rad = r() * 1.45 + 0.25;
        const tint = ['#e6f2ff', '#ffe4b5', '#b9ecff', '#ffffff'][i % 4];
        ellipse(c, x, y, rad, rad, tint);
        if (i % 24 === 0) {
          c.strokeStyle = 'rgba(255,255,255,0.45)';
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(x - 6, y); c.lineTo(x + 6, y);
          c.moveTo(x, y - 6); c.lineTo(x, y + 6);
          c.stroke();
        }
      }

      // Realistic lit ringed planetoid
      c.save();
      c.translate(655, 122);
      const pg = c.createRadialGradient(-28, -28, 6, 0, 0, 88);
      pg.addColorStop(0, '#ffe3b3');
      pg.addColorStop(0.45, '#b67b87');
      pg.addColorStop(0.82, '#3d3358');
      pg.addColorStop(1, '#121329');
      ellipse(c, 0, 0, 80, 80, pg);
      // Atmospheric limb glow
      ellipse(c, 0, 0, 81, 81, null, 'rgba(170, 224, 255, 0.22)', 2.5);
      // Tilted planetary ring
      c.rotate(-0.24);
      c.strokeStyle = 'rgba(244, 214, 168, 0.35)';
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(0, 0, 128, 22, 0, 0.12, Math.PI - 0.12);
      c.stroke();
      c.restore();

      cache.set(key, b); return b;
    }

    /* ---- RACING HIGHWAY ---- */
    if (m === 'race') {
      // Tropical roadside grass shoulders
      c.fillStyle = grad(c, 0, 0, 0, H, ['#2e7844', '#1d522f']);
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) {
        ellipse(c, r() * 55, r() * H, 12 + r() * 14, 8 + r() * 10, i % 2 ? '#3e9251' : '#25663b');
        ellipse(c, 745 + r() * 55, r() * H, 12 + r() * 14, 8 + r() * 10, i % 2 ? '#3e9251' : '#25663b');
      }

      // Asphalt surface with subtle texture
      c.fillStyle = grad(c, 45, 0, 755, 0, ['#2c3742', '#3f4d59', '#2b3540']);
      c.fillRect(50, 0, 700, H);
      for (let i = 0; i < 500; i++) {
        c.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
        c.fillRect(55 + r() * 690, r() * H, 2, 2);
      }

      // Alternating red/white racing kerbs
      for (let y = 0; y < H; y += 28) {
        const alt = (y / 28) % 2 === 0;
        c.fillStyle = alt ? '#e24c3b' : '#f4f6f7';
        c.fillRect(42, y, 10, 28);
        c.fillRect(748, y, 10, 28);
      }

      // Double amber road edge lines
      c.fillStyle = '#f5cf60';
      c.fillRect(60, 0, 4, H);
      c.fillRect(736, 0, 4, H);

      // Lane markings scroll in the frame renderer.
      cache.set(key, b); return b;
    }

    /* ---- TROPICAL CARIBBEAN COAST / RAINFOREST ---- */
    // Warm sunlit sky gradient
    c.fillStyle = grad(c, 0, 0, 0, 210, ['#1b7ec2', '#70cfe2', '#dff8f4']);
    c.fillRect(0, 0, W, 210);

    // Soft glowing tropical sun
    const sun = rgrad(c, 688, 72, 4, 688, 72, 95, ['#fffbe0', 'rgba(255, 240, 175, 0.72)', 'rgba(255, 232, 160, 0)']);
    ellipse(c, 688, 72, 95, 95, sun);
    ellipse(c, 688, 72, 28, 28, '#fffdf0');

    // Fluffy volumetric clouds
    cloud(c, 130, 58, 0.9);
    cloud(c, 420, 46, 1.05);
    cloud(c, 595, 86, 0.75);

    // Turquoise-to-deep-cobalt Caribbean Sea
    c.fillStyle = grad(c, 0, 155, 0, 345, ['#57d0d6', '#1696aa', '#095f75']);
    c.fillRect(0, 155, W, 190);

    // Sunlit ocean wave glints
    for (let i = 0; i < 95; i++) {
      const wx = r() * W;
      const wy = 162 + r() * 165;
      const wlen = 12 + r() * 44;
      c.fillStyle = wy < 210 ? 'rgba(255, 253, 224, 0.42)' : 'rgba(205, 255, 255, 0.28)';
      c.fillRect(wx, wy, wlen, 1.4);
    }

    // Volcanic Pitons on the horizon + atmospheric mist
    piton(c, 155, 62, 165);
    piton(c, 335, 96, 190);
    c.fillStyle = grad(c, 0, 235, 0, 295, ['rgba(220, 248, 245, 0)', 'rgba(220, 248, 245, 0.28)']);
    c.fillRect(0, 235, W, 60);

    // Lush rainforest canopy for fly / jump / odd
    if (m === 'fly' || m === 'jump' || m === 'odd') {
      for (let i = 0; i < 120; i++) {
        const fx = r() * W;
        const fy = 262 + r() * 88;
        const fr = 16 + r() * 28;
        ellipse(c, fx, fy, fr, fr * 0.68, rgrad(c, fx - 4, fy - 5, 2, fx, fy, fr, [
          ['#5db158', '#338148', '#174c37'][i % 3],
          '#113b2d'
        ]));
      }
    }

    // Wet shoreline foam & curved golden beach
    c.fillStyle = grad(c, 0, 334, 0, H, ['#fff5d6', '#e7c981', '#ad7e47']);
    c.beginPath();
    c.moveTo(0, 342);
    c.quadraticCurveTo(W * 0.5, 332, W, 346);
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();

    // Surf foam edge
    c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 341);
    c.quadraticCurveTo(W * 0.5, 331, W, 345);
    c.stroke();

    // Fine sand grain
    for (let i = 0; i < 420; i++) {
      ellipse(c, r() * W, 348 + r() * 72, 1 + r() * 1.6, 0.9, i % 2 ? 'rgba(115, 84, 46, 0.22)' : 'rgba(255, 248, 220, 0.25)');
    }

    // Framing palms
    palm(c, 42, 368, 165, 1);
    palm(c, 758, 372, 195, -1);

    // Realistic Caribbean open-air market stalls for Shop mode
    if (m === 'shop') {
      for (const sx of [75, 335, 595]) {
        // Wooden posts & back wall
        rect(c, sx + 4, 114, 122, 88, 4, grad(c, sx, 114, sx, 202, ['#9e6942', '#6e4225']));
        rect(c, sx, 108, 130, 8, 3, '#5c361d');
        // Striped cloth canopy with scalloped shadow
        for (let j = 0; j < 6; j++) {
          const stripe = j % 2 ? '#fff4cf' : '#d65d38';
          rect(c, sx - 4 + j * 23, 94, 23, 24, [2, 2, 7, 7], stripe, 'rgba(60, 25, 10, 0.22)', 1);
        }
        // Display crates with tropical produce
        rect(c, sx + 8, 168, 114, 30, 4, '#875431', '#4d2c15', 1.2);
        for (let j = 0; j < 6; j++) {
          const fx = sx + 20 + j * 18;
          const fy = 166;
          ellipse(c, fx, fy, 8, 7.5, rgrad(c, fx - 2, fy - 2, 1, fx, fy, 9, j % 2 ? ['#ffd56b', '#e58f24'] : ['#9be066', '#468a32']));
        }
      }
    }

    cache.set(key, b); return b;
  }

  function actor(c, m, p, t) {
    c.save();
    c.translate(p.x, p.y);

    // Soft grounded shadow
    ellipse(c, 0, 20, 22, 6, 'rgba(4, 22, 28, 0.34)');

    /* ---- SPACECRAFT (space / blast) ---- */
    if (m === 'space' || m === 'blast') {
      if (m === 'space') c.rotate(p.a + Math.PI / 2);

      // Flickering plasma exhaust
      const flame = 12 + Math.sin(t / 45) * 6;
      ellipse(c, 0, 20 + flame * 0.35, 9, flame * 0.65, rgrad(c, 0, 14, 1, 0, 24, flame, ['#ffffff', '#ffdf6b', 'rgba(255, 115, 36, 0)']));

      // Wing fins + metallic fuselage
      path(c, [[-21, 16], [-12, -2], [12, -2], [21, 16], [10, 12], [-10, 12]],
        grad(c, -21, 0, 21, 0, ['#3e5c78', '#8ba7c4', '#3e5c78']), '#1f3347', 1.4);
      path(c, [[0, -30], [-13, 14], [0, 18], [13, 14]],
        grad(c, -13, -10, 13, 10, ['#9db8d4', '#f7fbff', '#587898']), '#29435c', 1.5);

      // Glass cockpit canopy with highlight
      ellipse(c, 0, -6, 6, 11, rgrad(c, -2, -10, 1, 0, -6, 12, ['#b8f6ff', '#27a9cf', '#0d4e6b']), '#e6fbff', 1);
      c.restore();
      return;
    }

    /* ---- SPORTS RACE CAR (race) ---- */
    if (m === 'race') {
      // Treaded rubber tires
      for (const [tx, ty] of [[-21, -18], [14, -18], [-21, 10], [14, 10]]) {
        rect(c, tx, ty, 7, 14, 3, '#1a2026', '#0a0e12', 1);
      }
      // Headlight beams
      path(c, [[-12, -27], [-24, -68], [-4, -68]], 'rgba(255, 248, 195, 0.22)');
      path(c, [[12, -27], [4, -68], [24, -68]], 'rgba(255, 248, 195, 0.22)');

      // Aerodynamic curved chassis
      rect(c, -18, -29, 36, 58, 12, grad(c, -18, 0, 18, 0, ['#9b1426', '#ff5442', '#8f1224']), '#540812', 1.5);
      // Racing stripe
      rect(c, -3, -28, 6, 56, 2, 'rgba(255, 245, 210, 0.85)');
      // Tinted windshield with diagonal reflection
      rect(c, -13, -12, 26, 20, 6, grad(c, -13, -12, 13, 8, ['#286382', '#102b3d']), '#d8f4ff', 1);
      path(c, [[-10, -10], [-2, -10], [-8, 4], [-11, 4]], 'rgba(255, 255, 255, 0.32)');
      // Rear spoiler
      rect(c, -19, 20, 38, 6, 2, '#222b33', '#ffc257', 1);
      c.restore();
      return;
    }

    /* ---- JACQUOT THE SAINT LUCIAN PARROT (fly) ---- */
    if (m === 'fly') {
      const flap = Math.sin(t / 75) * 14;
      // Red/gold/blue tail feathers
      path(c, [[-10, 3], [-32, 18], [-22, 2], [-30, -4]], grad(c, -30, 0, -10, 10, ['#e8b93b', '#b83d2e']));
      // Back wing
      path(c, [[-2, -2], [-22, -22 - flap], [-14, 7], [2, 6]], grad(c, -22, -20, 0, 6, ['#1e5e47', '#3f9959']), '#154433', 1);
      // Emerald body with signature Saint Lucian red chest patch
      ellipse(c, 0, 1, 19, 12.5, rgrad(c, -4, -4, 2, 0, 1, 20, ['#63c258', '#338847', '#1a5632']));
      ellipse(c, 7, 4, 8, 6.5, '#d6453a');
      // Front wing
      path(c, [[2, 0], [22, -18 - flap], [14, 10], [-2, 8]], grad(c, 0, -15, 20, 10, ['#4eb860', '#216e47']), '#154433', 1);
      // Cobalt-blue head, white eye ring & curved parrot beak
      ellipse(c, 13, -9, 10.5, 10.5, rgrad(c, 10, -12, 2, 13, -9, 12, ['#4fa2e8', '#255d96', '#163c66']));
      ellipse(c, 16, -10, 3.6, 3.6, '#fff');
      ellipse(c, 16.5, -10, 1.8, 1.8, '#111');
      path(c, [[21, -11], [31, -5], [24, 1], [20, -2]], grad(c, 21, -11, 30, 0, ['#f3d68a', '#b88c3a']), '#5e4418', 1);
      c.restore();
      return;
    }

    /* ---- CARIBBEAN STUDENT EXPLORER (jump / odd / chest) ---- */
    const stride = Math.sin(t / 95) * 6;
    // Backpack
    rect(c, -16, -12, 10, 20, 4, '#246685', '#154054', 1.2);
    // Legs + sneakers
    for (const side of [-1, 1]) {
      const lx = side * 6;
      const swing = stride * side;
      c.strokeStyle = '#254a68';
      c.lineWidth = 6.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(lx, 7);
      c.lineTo(lx + swing, 19);
      c.stroke();
      ellipse(c, lx + swing + 2, 20, 5.5, 3, '#fff');
    }
    // Shirt with collar & highlight
    rect(c, -11, -12, 22, 22, 8, grad(c, -11, -12, 11, 10, ['#ffb947', '#e58822']), '#8f500d', 1.3);
    // Head with natural skin shading
    ellipse(c, 0, -22, 12, 12.5, rgrad(c, -3, -25, 2, 0, -22, 14, ['#c48354', '#945a33', '#6b3e1f']));
    // Hair & expressive eyes
    ellipse(c, -1, -29, 12.5, 6.5, '#2b221e');
    ellipse(c, 4.5, -21, 2.5, 2.8, '#fff');
    ellipse(c, 5.2, -21, 1.3, 1.5, '#1b1b1b');
    // Sun visor / brim
    path(c, [[-11, -28], [13, -28], [16, -24], [-10, -25]], '#218b7e', '#11544b', 1);

    c.restore();
  }

  function item(c, m, o, t) {
    c.save();
    c.translate(o.x, o.y);

    const wide = m === 'chest' || m === 'shop' || m === 'race';
    ellipse(c, 0, 27, wide ? 74 : 29, 7.5, 'rgba(0, 0, 0, 0.28)');

    if (m === 'space') {
      // Craggy 3D-lit asteroid
      const r = rng(o.n + 5);
      const pts = Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI * 2) / 12;
        const d = 27 + r() * 7;
        return [Math.cos(a) * d, Math.sin(a) * d];
      });
      path(c, pts, rgrad(c, -12, -14, 4, 4, 4, 34, ['#cfc2b6', '#7d7782', '#353847']), '#242733', 1.6);
      for (let i = 0; i < 4; i++) {
        const cx = r() * 28 - 14;
        const cy = r() * 24 - 12;
        ellipse(c, cx, cy, 4 + r() * 3, 2.8, 'rgba(40, 42, 54, 0.55)', 'rgba(225, 215, 205, 0.22)', 0.8);
      }
    } else if (m === 'jump') {
      // Realistic 3D-rimmed Eastern Caribbean gold coin
      const glint = Math.sin(t / 280 + o.x * 0.05) * 0.15 + 0.85;
      ellipse(c, 0, 2, 29, 29, '#8a5710');
      ellipse(c, 0, -1, 28, 28, rgrad(c, -9, -11, 2, 0, -1, 29, ['#fff7b8', '#f0ba42', '#9e6b14']), '#7a500c', 1.5);
      ellipse(c, 0, -1, 22, 22, null, `rgba(255, 248, 198, ${glint})`, 1.4);
    } else if (m === 'chest') {
      // Domed wood-and-brass treasure chest
      rect(c, -78, -28, 156, 54, 10, grad(c, 0, -28, 0, 26, ['#c47b3a', '#7c441e', '#4d2811']), '#3a1d0b', 1.8);
      // Wood plank lines
      c.strokeStyle = 'rgba(48, 22, 8, 0.5)';
      c.lineWidth = 1.4;
      for (const py of [-10, 8]) {
        c.beginPath(); c.moveTo(-76, py); c.lineTo(76, py); c.stroke();
      }
      // Brass straps & rivets
      for (const sx of [-62, 54]) {
        rect(c, sx, -28, 11, 54, 2, grad(c, sx, 0, sx + 11, 0, ['#ffe68a', '#d49a2a', '#8c6010']), '#6b4708', 1);
      }
      rect(c, -11, -10, 22, 20, 4, grad(c, 0, -10, 0, 10, ['#ffec9e', '#d69d2c']), '#6b4708', 1.2);
    } else if (m === 'fly') {
      // Ripe blushed Saint Lucian mango with veined leaf
      c.save();
      c.rotate(-0.18);
      ellipse(c, 0, 1, 30, 25, rgrad(c, -10, -10, 3, 2, 2, 32, ['#ffe57a', '#f28c2c', '#bd3c1e']), '#852810', 1.4);
      ellipse(c, -9, -8, 9, 4.5, 'rgba(255, 255, 255, 0.38)');
      path(c, [[2, -23], [22, -34], [12, -19]], grad(c, 2, -23, 22, -34, ['#68ba54', '#2e7c3a']), '#1e5727', 1);
      c.restore();
    } else if (m === 'odd') {
      // Shelled Caribbean island crab enemy
      for (const side of [-1, 1]) {
        // Claws & legs
        path(c, [[side * 22, -4], [side * 36, -16], [side * 28, -22], [side * 20, -10]], '#d44835', '#7a2015', 1.2);
        for (const ly of [4, 12, 20]) {
          c.strokeStyle = '#a83122'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(side * 22, ly - 4); c.lineTo(side * 35, ly + 2); c.stroke();
        }
      }
      ellipse(c, 0, 0, 31, 24, rgrad(c, -8, -8, 3, 0, 0, 32, ['#ff8d63', '#c8422f', '#731d14']), '#54120b', 1.6);
      ellipse(c, -12, -18, 5, 6, '#fff', '#54120b', 1);
      ellipse(c, 12, -18, 5, 6, '#fff', '#54120b', 1);
      ellipse(c, -11, -18, 2.2, 2.8, '#111');
      ellipse(c, 13, -18, 2.2, 2.8, '#111');
    } else if (m === 'shop') {
      // Woven crate / market tag
      rect(c, -78, -26, 156, 52, 10, grad(c, 0, -26, 0, 26, ['#e8c682', '#b98744']), '#6b491c', 1.8);
      rect(c, -72, -20, 144, 40, 7, grad(c, 0, -20, 0, 20, ['#fffaf0', '#f5e7c8']), '#b58d52', 1.2);
    } else if (m === 'race') {
      // 3D overhead/lane highway checkpoint arch
      rect(c, -72, -24, 144, 48, 12, grad(c, 0, -24, 0, 24, ['#2a94b0', '#124666']), '#9ce6f8', 1.8);
    } else {
      // Blast target pod
      ellipse(c, 0, 0, 31, 26, rgrad(c, -8, -8, 3, 0, 0, 32, ['#58d8eb', '#186c8c', '#0b3247']), '#a8f4ff', 1.8);
    }

    // High-contrast crisp badge for the number so realism never hurts legibility
    const badgeW = m === 'shop' || m === 'chest' || m === 'race' ? 116 : 50;
    const badgeH = 28;
    rect(c, -badgeW / 2, -14, badgeW, badgeH, 7, 'rgba(11, 30, 48, 0.90)', 'rgba(255, 240, 185, 0.65)', 1.2);
    c.font = '800 20px system-ui, -apple-system, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffffff';
    c.fillText(o.label ?? ((m === 'shop' ? 'EC$' : '') + o.n), 0, 1, badgeW - 6);

    c.restore();
  }

  window.MQArcadeArt = { backdrop, actor, item };
})();
