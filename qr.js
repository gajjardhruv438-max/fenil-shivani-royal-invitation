/* ==========================================================================
   Lightweight Self-Contained QR Code SVG Renderer (Zero External Network)
   Supports standard byte-mode Version 1–6 (up to 134 bytes) with ECC Level L.
   Cleanly handles wedding invitation URLs both online and offline.
   ========================================================================== */
(function () {
  // GF(256) tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const buf = new Array(data.length + ecCount).fill(0);
    for (let i = 0; i < data.length; i++) buf[i] = data[i];
    for (let i = 0; i < data.length; i++) {
      const coef = buf[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return buf.slice(data.length);
  }

  // Version tables for ECC Level L (single block up to V5, 2 blocks V6)
  const VERSIONS = [
    null,
    { size: 21, total: 26, data: 19, ec: 7, align: [] },
    { size: 25, total: 44, data: 34, ec: 10, align: [6, 18] },
    { size: 29, total: 70, data: 55, ec: 15, align: [6, 22] },
    { size: 33, total: 100, data: 80, ec: 20, align: [6, 26] },
    { size: 37, total: 134, data: 108, ec: 26, align: [6, 30] },
    { size: 41, total: 172, data: 136, ec: 36, align: [6, 34] },
  ];

  // Format info for ECC L (01) and Mask 0..7
  const FORMAT_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
  ];

  function encodeBytes(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver < VERSIONS.length) {
      const cap = VERSIONS[ver].data - 2; // 4-bit mode + 8-bit length + 4-bit term
      if (bytes.length <= cap) break;
      ver++;
    }
    if (ver >= VERSIONS.length) {
      // Fallback: truncate safely so we always render a valid code
      return encodeBytes(text.slice(0, 120));
    }

    const spec = VERSIONS[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    const maxBits = spec.data * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (codewords.length < spec.data) {
      codewords.push(pads[p++ % 2]);
    }

    let finalStream = [];
    if (ver === 6) {
      // V6-L has 2 blocks of 68 data + 18 EC
      const b1 = codewords.slice(0, 68);
      const b2 = codewords.slice(68, 136);
      const e1 = rsEncode(b1, 18);
      const e2 = rsEncode(b2, 18);
      for (let i = 0; i < 68; i++) {
        finalStream.push(b1[i], b2[i]);
      }
      for (let i = 0; i < 18; i++) {
        finalStream.push(e1[i], e2[i]);
      }
    } else {
      const ec = rsEncode(codewords, spec.ec);
      finalStream = codewords.concat(ec);
    }

    return { ver, spec, stream: finalStream };
  }

  function buildMatrix(text) {
    const { spec, stream } = encodeBytes(text);
    const n = spec.size;
    const mat = Array.from({ length: n }, () => Array(n).fill(null));
    const reserved = Array.from({ length: n }, () => Array(n).fill(false));

    const setMod = (r, c, v, isRes = true) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      mat[r][c] = v ? 1 : 0;
      if (isRes) reserved[r][c] = true;
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(r0 + r, c0 + c, inside && (border || core), true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    // Dark module
    setMod(n - 8, 8, 1, true);

    // Alignment patterns
    if (spec.align.length >= 2) {
      const coords = spec.align;
      for (const r of coords) {
        for (const c of coords) {
          if (reserved[r][c]) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const dark =
                Math.abs(dr) === 2 ||
                Math.abs(dc) === 2 ||
                (dr === 0 && dc === 0);
              setMod(r + dr, c + dc, dark, true);
            }
          }
        }
      }
    }

    // Reserve format areas
    for (let i = 0; i <= 8; i++) {
      if (!reserved[8][i]) { mat[8][i] = 0; reserved[8][i] = true; }
      if (!reserved[i][8]) { mat[i][8] = 0; reserved[i][8] = true; }
    }
    for (let i = 0; i < 8; i++) {
      if (!reserved[8][n - 1 - i]) { mat[8][n - 1 - i] = 0; reserved[8][n - 1 - i] = true; }
      if (!reserved[n - 1 - i][8]) { mat[n - 1 - i][8] = 0; reserved[n - 1 - i][8] = true; }
    }

    // Convert stream to bits
    const dataBits = [];
    for (const byte of stream) {
      for (let i = 7; i >= 0; i--) dataBits.push((byte >>> i) & 1);
    }

    // Place data modules in zigzag order
    let bitIdx = 0;
    let upward = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let rowStep = 0; rowStep < n; rowStep++) {
        const r = upward ? n - 1 - rowStep : rowStep;
        for (let offset = 0; offset < 2; offset++) {
          const c = col - offset;
          if (reserved[r][c]) continue;
          const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          // Mask 0: (r + c) % 2 === 0
          const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
          mat[r][c] = masked;
        }
      }
      upward = !upward;
    }

    // Apply format info for ECC L + Mask 0 (exact ISO/IEC 18004 positions)
    const fmt = FORMAT_L[0];
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((fmt >>> i) & 1);
    const hCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7],
      [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
    ];
    const vCoords = [
      [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
      [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i++) {
      mat[hCoords[i][0]][hCoords[i][1]] = fmtBits[i];
      mat[vCoords[i][0]][vCoords[i][1]] = fmtBits[i];
    }

    return mat;
  }

  window.renderQrSvg = function renderQrSvg(text, opts = {}) {
    const fg = opts.fg || '#4A0E17';
    const bg = opts.bg || '#FBF3E6';
    const size = opts.size || 200;
    const quiet = 3;
    const mat = buildMatrix(text);
    const n = mat.length;
    const total = n + quiet * 2;
    let paths = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 1) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" role="img" aria-label="QR Code for Fenil and Shivani Wedding Invitation">
      <rect width="${total}" height="${total}" rx="1.5" fill="${bg}"/>
      <path d="${paths}" fill="${fg}"/>
    </svg>`;
  };
})();
