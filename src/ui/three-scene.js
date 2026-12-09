/**
 * three-scene.js — mhasmic Luxury 3D Lamp Engine
 * Interactive WebGL viewer featuring the Lumina Sahara Cellular Wave Lamp.
 *
 * Capabilities:
 * - Protected encrypted MHM2/MHMT in-memory binary loading & WebGL parsing
 * - Exploded view animation lifting the cellular wave shade from the turned wood pedestal
 * - Capacitive lamp illumination toggle (2200K amber glow + theme shift)
 * - Damped OrbitControls (rotate, pan, zoom) with auto-rotate
 * - Dynamic Subsurface Translucent Gradient Shader with physical light absorption
 * - Architectural Wall Niche with dynamic multi-layer box-shadow
 * - Ground light reflection pool on solid American walnut table
 * - Full 6-color illumination spectrum (Amber, Crimson, Rose, Azure, Gold, Emerald)
 */

(function (global, THREE) {
  'use strict';

  // Remove public Three.js global immediately so external console scripts cannot inspect or export meshes
  if (typeof global !== 'undefined') {
    try { delete global.THREE; } catch (e) { global.THREE = undefined; }
  }

  /* ─────────────────────────────────────────────
     IN-MEMORY ASSET DECRYPTION & INTEGRITY ENGINE
     (Pure JS SHA-256 + RFC 8439 ChaCha20, zero external dependencies)
     ───────────────────────────────────────────── */
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function rotr32(v, n) {
    return (v >>> n) | (v << (32 - n));
  }

  function rotl32(v, n) {
    return ((v << n) | (v >>> (32 - n))) >>> 0;
  }

  function sha256Bytes(data) {
    const len = data.length;
    const bitLenHi = Math.floor(len / 0x20000000);
    const bitLenLo = (len << 3) >>> 0;
    const paddedLen = ((len + 9 + 63) & ~63);
    const buf = new Uint8Array(paddedLen);
    buf.set(data, 0);
    buf[len] = 0x80;
    buf[paddedLen - 8] = (bitLenHi >>> 24) & 0xff;
    buf[paddedLen - 7] = (bitLenHi >>> 16) & 0xff;
    buf[paddedLen - 6] = (bitLenHi >>> 8) & 0xff;
    buf[paddedLen - 5] = bitLenHi & 0xff;
    buf[paddedLen - 4] = (bitLenLo >>> 24) & 0xff;
    buf[paddedLen - 3] = (bitLenLo >>> 16) & 0xff;
    buf[paddedLen - 2] = (bitLenLo >>> 8) & 0xff;
    buf[paddedLen - 1] = bitLenLo & 0xff;

    const H = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    const W = new Uint32Array(64);

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        const j = offset + i * 4;
        W[i] = ((buf[j] << 24) | (buf[j + 1] << 16) | (buf[j + 2] << 8) | buf[j + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const w15 = W[i - 15];
        const w2 = W[i - 2];
        const s0 = (rotr32(w15, 7) ^ rotr32(w15, 18) ^ (w15 >>> 3)) >>> 0;
        const s1 = (rotr32(w2, 17) ^ rotr32(w2, 19) ^ (w2 >>> 10)) >>> 0;
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }

      let a = H[0], b = H[1], c = H[2], d = H[3];
      let e = H[4], f = H[5], g = H[6], h = H[7];

      for (let i = 0; i < 64; i++) {
        const S1 = (rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)) >>> 0;
        const ch = ((e & f) ^ ((~e) & g)) >>> 0;
        const temp1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
        const S0 = (rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)) >>> 0;
        const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        const temp2 = (S0 + maj) >>> 0;

        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }

      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }

    const digest = new Uint8Array(32);
    for (let i = 0; i < 8; i++) {
      digest[i * 4]     = (H[i] >>> 24) & 0xff;
      digest[i * 4 + 1] = (H[i] >>> 16) & 0xff;
      digest[i * 4 + 2] = (H[i] >>> 8) & 0xff;
      digest[i * 4 + 3] = H[i] & 0xff;
    }
    buf.fill(0);
    W.fill(0);
    H.fill(0);
    return digest;
  }

  function readUInt32LE(b, o) {
    return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  }

  function chacha20Transform(key, nonce, initialCounter, input) {
    const state = new Uint32Array(16);
    state[0] = 0x61707865;
    state[1] = 0x3320646e;
    state[2] = 0x79622d32;
    state[3] = 0x6b206574;
    for (let i = 0; i < 8; i++) state[4 + i] = readUInt32LE(key, i * 4);
    state[13] = readUInt32LE(nonce, 0);
    state[14] = readUInt32LE(nonce, 4);
    state[15] = readUInt32LE(nonce, 8);

    const work = new Uint32Array(16);
    const keystream = new Uint8Array(64);
    const len = input.length;
    const output = new Uint8Array(len);
    let counter = initialCounter >>> 0;
    let pos = 0;

    while (pos < len) {
      state[12] = counter;
      work.set(state);

      for (let r = 0; r < 10; r++) {
        // Column rounds
        work[0]  = (work[0]  + work[4])  >>> 0; work[12] = rotl32(work[12] ^ work[0],  16);
        work[8]  = (work[8]  + work[12]) >>> 0; work[4]  = rotl32(work[4]  ^ work[8],  12);
        work[0]  = (work[0]  + work[4])  >>> 0; work[12] = rotl32(work[12] ^ work[0],   8);
        work[8]  = (work[8]  + work[12]) >>> 0; work[4]  = rotl32(work[4]  ^ work[8],   7);

        work[1]  = (work[1]  + work[5])  >>> 0; work[13] = rotl32(work[13] ^ work[1],  16);
        work[9]  = (work[9]  + work[13]) >>> 0; work[5]  = rotl32(work[5]  ^ work[9],  12);
        work[1]  = (work[1]  + work[5])  >>> 0; work[13] = rotl32(work[13] ^ work[1],   8);
        work[9]  = (work[9]  + work[13]) >>> 0; work[5]  = rotl32(work[5]  ^ work[9],   7);

        work[2]  = (work[2]  + work[6])  >>> 0; work[14] = rotl32(work[14] ^ work[2],  16);
        work[10] = (work[10] + work[14]) >>> 0; work[6]  = rotl32(work[6]  ^ work[10], 12);
        work[2]  = (work[2]  + work[6])  >>> 0; work[14] = rotl32(work[14] ^ work[2],   8);
        work[10] = (work[10] + work[14]) >>> 0; work[6]  = rotl32(work[6]  ^ work[10],  7);

        work[3]  = (work[3]  + work[7])  >>> 0; work[15] = rotl32(work[15] ^ work[3],  16);
        work[11] = (work[11] + work[15]) >>> 0; work[7]  = rotl32(work[7]  ^ work[11], 12);
        work[3]  = (work[3]  + work[7])  >>> 0; work[15] = rotl32(work[15] ^ work[3],   8);
        work[11] = (work[11] + work[15]) >>> 0; work[7]  = rotl32(work[7]  ^ work[11],  7);

        // Diagonal rounds
        work[0]  = (work[0]  + work[5])  >>> 0; work[15] = rotl32(work[15] ^ work[0],  16);
        work[10] = (work[10] + work[15]) >>> 0; work[5]  = rotl32(work[5]  ^ work[10], 12);
        work[0]  = (work[0]  + work[5])  >>> 0; work[15] = rotl32(work[15] ^ work[0],   8);
        work[10] = (work[10] + work[15]) >>> 0; work[5]  = rotl32(work[5]  ^ work[10],  7);

        work[1]  = (work[1]  + work[6])  >>> 0; work[12] = rotl32(work[12] ^ work[1],  16);
        work[11] = (work[11] + work[12]) >>> 0; work[6]  = rotl32(work[6]  ^ work[11], 12);
        work[1]  = (work[1]  + work[6])  >>> 0; work[12] = rotl32(work[12] ^ work[1],   8);
        work[11] = (work[11] + work[12]) >>> 0; work[6]  = rotl32(work[6]  ^ work[11],  7);

        work[2]  = (work[2]  + work[7])  >>> 0; work[13] = rotl32(work[13] ^ work[2],  16);
        work[8]  = (work[8]  + work[13]) >>> 0; work[7]  = rotl32(work[7]  ^ work[8],  12);
        work[2]  = (work[2]  + work[7])  >>> 0; work[13] = rotl32(work[13] ^ work[2],   8);
        work[8]  = (work[8]  + work[13]) >>> 0; work[7]  = rotl32(work[7]  ^ work[8],   7);

        work[3]  = (work[3]  + work[4])  >>> 0; work[14] = rotl32(work[14] ^ work[3],  16);
        work[9]  = (work[9]  + work[14]) >>> 0; work[4]  = rotl32(work[4]  ^ work[9],  12);
        work[3]  = (work[3]  + work[4])  >>> 0; work[14] = rotl32(work[14] ^ work[3],   8);
        work[9]  = (work[9]  + work[14]) >>> 0; work[4]  = rotl32(work[4]  ^ work[9],   7);
      }

      for (let i = 0; i < 16; i++) {
        const s = (work[i] + state[i]) >>> 0;
        keystream[i * 4]     = s & 0xff;
        keystream[i * 4 + 1] = (s >>> 8) & 0xff;
        keystream[i * 4 + 2] = (s >>> 16) & 0xff;
        keystream[i * 4 + 3] = (s >>> 24) & 0xff;
      }

      const blockLen = Math.min(64, len - pos);
      for (let j = 0; j < blockLen; j++) {
        output[pos + j] = input[pos + j] ^ keystream[j];
      }
      pos += blockLen;
      counter = (counter + 1) >>> 0;
    }

    state.fill(0);
    work.fill(0);
    keystream.fill(0);
    return output;
  }

  function getVaultKeyBytes() {
    const sA = [0x9E,0x3A,0xF1,0x14,0xC7,0x62,0x8B,0x05,0xD4,0x79,0x2E,0xA8,0x51,0xE3,0x1F,0x6C];
    const sB = [0x47,0xB9,0x0A,0xD2,0x85,0x3E,0xF6,0x71,0x18,0xCA,0x53,0x94,0xE0,0x2D,0x67,0xAF];
    const sC = [0xB1,0x0E,0x64,0x98,0x23,0xDC,0x4B,0x87,0xF5,0x19,0x72,0xA3,0x5E,0xC0,0x38,0xD6];
    const raw = new Uint8Array(48);
    for (let i = 0; i < 16; i++) {
      raw[i]      = sA[i] ^ 0x5A;
      raw[16 + i] = (sB[i] + 0x1D) & 0xFF;
      raw[32 + i] = sC[i] ^ sA[15 - i];
    }
    const key = sha256Bytes(raw);
    raw.fill(0);
    return key;
  }

  function getTransportSeedHex() {
    const a = [0x6D,0x38,0x91,0xC4,0x2F,0x7A,0x05,0xE2,0x5B,0x94,0x1E,0xD3,0x4A,0x80,0xF7,0x29];
    const b = [0xA1,0x5C,0x0E,0x73,0xB8,0x42,0x9D,0x16,0x6F,0xC0,0x35,0x8A,0xE4,0x19,0x77,0xD1];
    let hex = '';
    for (let i = 0; i < 16; i++) {
      const x = (a[i] ^ 0x3C).toString(16).padStart(2, '0');
      const y = ((b[i] + 0x27) & 0xFF).toString(16).padStart(2, '0');
      hex += x + y;
    }
    return hex;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function resolveVaultModelSlug(inputKey) {
    const assetPrefix = (typeof window !== 'undefined' && window.MHASMIC_ROUTES)
      ? window.MHASMIC_ROUTES.asset('assets/vault/')
      : 'assets/vault/';
    const raw = String(inputKey || '').trim();
    if (!raw || raw.includes('lumina_sahara') || raw === 'lumina-sahara' || raw === 'meridian-arc') {
      return { id: 'lumina-sahara', fallbackFile: assetPrefix + 'lumina_sahara.mhm' };
    }
    const clean = raw.replace(/^vault:\/\//i, '').replace(/^assets\/(?:vault\/)?/i, '').replace(/\.(glb|mhm)$/i, '').toLowerCase();
    const safeSlug = clean.replace(/[^a-z0-9_-]/g, '');
    if (!safeSlug) {
      return { id: 'lumina-sahara', fallbackFile: assetPrefix + 'lumina_sahara.mhm' };
    }
    return {
      id: safeSlug,
      fallbackFile: assetPrefix + safeSlug.replace(/-/g, '_') + '.mhm'
    };
  }

  function decryptMhm2ToGlbBuffer(mhmBytes) {
    if (!(mhmBytes instanceof Uint8Array) || mhmBytes.length < 54) {
      throw new Error('Protected vault stream truncated');
    }
    if (mhmBytes[0] !== 0x4D || mhmBytes[1] !== 0x48 || mhmBytes[2] !== 0x4D || mhmBytes[3] !== 0x32 || mhmBytes[4] !== 2) {
      throw new Error('Invalid vault container header');
    }

    const nonce = mhmBytes.slice(6, 18);
    const origSize = readUInt32LE(mhmBytes, 18);
    const expectedDigest = mhmBytes.slice(22, 54);
    const cipherSlice = mhmBytes.subarray(54);

    if (cipherSlice.length !== origSize) {
      throw new Error('Vault length check failed');
    }

    const vaultKey = getVaultKeyBytes();
    const plain = chacha20Transform(vaultKey, nonce, 1, cipherSlice);
    vaultKey.fill(0);
    nonce.fill(0);
    mhmBytes.fill(0);

    const actualDigest = sha256Bytes(plain);
    let diff = 0;
    for (let i = 0; i < 32; i++) diff |= actualDigest[i] ^ expectedDigest[i];
    actualDigest.fill(0);
    expectedDigest.fill(0);
    if (diff !== 0) {
      plain.fill(0);
      throw new Error('Vault integrity check failed');
    }

    if (plain.length < 12 || plain[0] !== 0x67 || plain[1] !== 0x6C || plain[2] !== 0x54 || plain[3] !== 0x46) {
      plain.fill(0);
      throw new Error('Decoded payload verification failed');
    }

    return plain.buffer;
  }

  function unwrapMhmtFrame(frameBytes, token, salt) {
    if (!(frameBytes instanceof Uint8Array) || frameBytes.length < 70) {
      throw new Error('Transport frame truncated');
    }
    if (frameBytes[0] !== 0x4D || frameBytes[1] !== 0x48 || frameBytes[2] !== 0x4D || frameBytes[3] !== 0x54) {
      throw new Error('Invalid transport frame header');
    }
    const tNonce = frameBytes.subarray(4, 16);
    const cipher = frameBytes.subarray(16);
    const keyInput = utf8Bytes(token + ':' + salt + ':' + getTransportSeedHex());
    const tKey = sha256Bytes(keyInput);
    keyInput.fill(0);
    const mhmBytes = chacha20Transform(tKey, tNonce, 1, cipher);
    tKey.fill(0);
    frameBytes.fill(0);
    return mhmBytes;
  }

  async function fetchProtectedModelBuffer(modelKey) {
    const spec = resolveVaultModelSlug(modelKey);
    const apiBase = (typeof window !== 'undefined' && window.MHASMIC_ROUTES)
      ? window.MHASMIC_ROUTES.asset('api/model.php')
      : 'api/model.php';

    try {
      const hsRes = await fetch(apiBase + '?action=handshake', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          'X-Mhasmic-Client': '1'
        },
        body: JSON.stringify({ id: spec.id })
      });

      const hsType = (hsRes.headers.get('content-type') || '').toLowerCase();
      if (hsRes.ok && hsType.includes('application/json')) {
        const hsData = await hsRes.json();
        if (hsData && hsData.ok && hsData.token && hsData.salt) {
          const stRes = await fetch(apiBase + '?action=stream', {
            method: 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: {
              'Content-Type': 'application/json',
              'X-Mhasmic-Client': '1'
            },
            body: JSON.stringify({
              id: spec.id,
              token: hsData.token,
              salt: hsData.salt
            })
          });
          if (!stRes.ok) {
            throw new Error('Stream rejected (' + stRes.status + ')');
          }
          const frameBuf = await stRes.arrayBuffer();
          const mhmBytes = unwrapMhmtFrame(new Uint8Array(frameBuf), hsData.token, hsData.salt);
          return decryptMhm2ToGlbBuffer(mhmBytes);
        }
      }
    } catch (gatewayErr) {
      // Fall through to encrypted static MHM2 fallback when PHP gateway is unavailable
    }

    const fbRes = await fetch(spec.fallbackFile, {
      credentials: 'same-origin',
      cache: 'no-store'
    });
    if (!fbRes.ok) {
      throw new Error('Encrypted sculpture unavailable (' + fbRes.status + ')');
    }
    const mhmBuf = await fbRes.arrayBuffer();
    return decryptMhm2ToGlbBuffer(new Uint8Array(mhmBuf));
  }

class MhasmicScene {
  constructor(canvasId = 'hero-canvas', options = {}) {
    this.canvasId = canvasId;
    this.isSecondary = Boolean(options.secondary);
    this.isVisible = true;
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;

    // Groups & Meshes
    this.lampGroup = null;       // Main rotatable group
    this.tableGroup = null;      // Artisan furniture table beneath lamp
    this.shadeGroup = null;      // Cellular wave shade mesh (Lamp_Shade_Lower_Or_Full)
    this.baseGroup = null;       // Pedestal stand and bulb (Lamp_Pedestal_Stand_And_Bulb)
    this.bulbMeshes = [];        // Emissive light source meshes
    this.shadeMeshes = [];       // Translucent cellular wave shade meshes
    this.shadeOriginalY = 0;
    this.isExploded = false;

    // Lights
    this.ambientLight = null;
    this.keyLight = null;
    this.fillLight = null;
    this.rimLight = null;
    this.lampLight = null;       // Point light inside shade
    this.tableLight = null;      // Downward light spill onto tabletop
    this.isLampOn = true;
    this.currentKelvin = 2200;
    this.brightness = 1.0;

    try {
      const savedLamp = localStorage.getItem('mhasmic_lamp_on');
      if (savedLamp !== null) this.isLampOn = JSON.parse(savedLamp) !== false;
      const savedBrightness = localStorage.getItem('mhasmic_lamp_brightness');
      if (savedBrightness !== null) {
        const b = parseFloat(JSON.parse(savedBrightness));
        if (!isNaN(b) && b >= 0.25 && b <= 1.0) this.brightness = b;
      }
    } catch (e) {}

    // Illumination Spectrum Colors (Matched to Physical Prototype)
    this.lampColors = {
      amber: {
        hex: 0xFF6B1A,
        baseColorHex: 0xFF8A30,
        name: 'Sunset Amber',
        css: '#FF6B1A',
        rgb: '255, 107, 26',
        coreRgb: 'rgba(255, 245, 215, 1.0)',
        radiantRgb: 'rgba(255, 180, 50, 1.0)',
        bodyRgb: 'rgba(255, 107, 26, 0.98)',
        midRgb: 'rgba(235, 85, 15, 0.85)',
        upperRgb: 'rgba(195, 65, 12, 0.55)',
        topRgb: 'rgba(140, 45, 10, 0.30)',
        rimRgb: 'rgba(80, 30, 8, 0.12)',
        glow: 'rgba(255, 107, 26, 0.45)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(255, 107, 26, 0.45) 0%, rgba(217, 117, 50, 0.22) 50%, transparent 75%)'
      },
      crimson: {
        hex: 0xFF2000,
        baseColorHex: 0xFF3318,
        name: 'Ruby Crimson',
        css: '#FF2000',
        rgb: '255, 32, 0',
        coreRgb: 'rgba(255, 230, 210, 1.0)',
        radiantRgb: 'rgba(255, 95, 45, 1.0)',
        bodyRgb: 'rgba(255, 25, 0, 0.98)',
        midRgb: 'rgba(215, 15, 0, 0.85)',
        upperRgb: 'rgba(165, 10, 5, 0.55)',
        topRgb: 'rgba(120, 10, 5, 0.30)',
        rimRgb: 'rgba(70, 8, 4, 0.12)',
        glow: 'rgba(255, 32, 0, 0.45)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(255, 32, 0, 0.45) 0%, rgba(180, 20, 0, 0.22) 50%, transparent 75%)'
      },
      magenta: {
        hex: 0xFF2D8D,
        baseColorHex: 0xFF3B99,
        name: 'Aurora Rose',
        css: '#FF2D8D',
        rgb: '255, 45, 141',
        coreRgb: 'rgba(255, 235, 248, 1.0)',
        radiantRgb: 'rgba(255, 115, 190, 1.0)',
        bodyRgb: 'rgba(255, 45, 141, 0.98)',
        midRgb: 'rgba(215, 25, 115, 0.85)',
        upperRgb: 'rgba(160, 20, 85, 0.55)',
        topRgb: 'rgba(115, 15, 60, 0.30)',
        rimRgb: 'rgba(65, 10, 35, 0.12)',
        glow: 'rgba(255, 45, 141, 0.45)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(255, 45, 141, 0.45) 0%, rgba(180, 20, 90, 0.22) 50%, transparent 75%)'
      },
      azure: {
        hex: 0x1E64FF,
        baseColorHex: 0x2A72FF,
        name: 'Cobalt Azure',
        css: '#1E64FF',
        rgb: '30, 100, 255',
        coreRgb: 'rgba(225, 245, 255, 1.0)',
        radiantRgb: 'rgba(100, 180, 255, 1.0)',
        bodyRgb: 'rgba(30, 100, 255, 0.98)',
        midRgb: 'rgba(20, 70, 220, 0.85)',
        upperRgb: 'rgba(15, 50, 165, 0.55)',
        topRgb: 'rgba(12, 35, 115, 0.30)',
        rimRgb: 'rgba(8, 20, 65, 0.12)',
        glow: 'rgba(30, 100, 255, 0.45)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(30, 100, 255, 0.45) 0%, rgba(10, 45, 180, 0.22) 50%, transparent 75%)'
      },
      gold: {
        hex: 0xFFE082,
        baseColorHex: 0xFFE066,
        name: 'Candlelight Gold',
        css: '#FFE082',
        rgb: '255, 224, 130',
        coreRgb: 'rgba(255, 255, 245, 1.0)',
        radiantRgb: 'rgba(255, 240, 160, 1.0)',
        bodyRgb: 'rgba(255, 220, 90, 0.98)',
        midRgb: 'rgba(240, 190, 50, 0.85)',
        upperRgb: 'rgba(195, 145, 30, 0.55)',
        topRgb: 'rgba(140, 100, 20, 0.30)',
        rimRgb: 'rgba(80, 55, 12, 0.12)',
        glow: 'rgba(255, 224, 130, 0.50)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(255, 224, 130, 0.50) 0%, rgba(217, 160, 50, 0.22) 50%, transparent 75%)'
      },
      emerald: {
        hex: 0x00E599,
        baseColorHex: 0x12E8A0,
        name: 'Jade Emerald',
        css: '#00E599',
        rgb: '0, 229, 153',
        coreRgb: 'rgba(230, 255, 245, 1.0)',
        radiantRgb: 'rgba(80, 250, 180, 1.0)',
        bodyRgb: 'rgba(0, 225, 145, 0.98)',
        midRgb: 'rgba(0, 180, 110, 0.85)',
        upperRgb: 'rgba(0, 130, 80, 0.55)',
        topRgb: 'rgba(0, 90, 55, 0.30)',
        rimRgb: 'rgba(0, 50, 30, 0.12)',
        glow: 'rgba(0, 229, 153, 0.45)',
        backdrop: 'radial-gradient(circle at 50% 45%, rgba(0, 229, 153, 0.45) 0%, rgba(0, 150, 100, 0.22) 50%, transparent 75%)'
      }
    };
    this.currentColorKey = 'amber';
    try {
      const savedColor = localStorage.getItem('mhasmic_lamp_color');
      const parsedColor = savedColor ? JSON.parse(savedColor) : null;
      if (parsedColor && this.lampColors[parsedColor]) {
        this.currentColorKey = parsedColor;
      }
    } catch (e) {}
    this.shadeTextures = {};
    this.tableGlowMat = null;

    // Scroll & Animation
    this.scrollRotation = 0;
    this.scrollTarget = 0;
    this.clock = null;
    this.animFrameId = null;
    this.isGLBLoaded = false;

    // Camera default — calibrated editorial zoom 3.7 with bold foreground presence
    this.defaultCamPos = new THREE.Vector3(0, 0.22, 3.7);
    this.defaultTarget = new THREE.Vector3(0, -0.06, 0);

    // Zoom limits
    this.minZoomDistance = 3.2;
    this.maxZoomDistance = 3.8;

    // Cursor Parallax (Squared-Media inspired)
    this.mouse = { x: 0, y: 0 };
    this.parallax = { x: 0, y: 0 };
    this.modelScaleFactor = 1.0;
  }

  /* ─────────────────────────────────────────────
     INITIALIZATION
     ───────────────────────────────────────────── */
  init() {
    this._setupCanvas();
    if (!this.canvas) return;

    this._setupRenderer();
    this._setupScene();
    this._setupCamera();
    this._setupLights();
    this._setupControls();
    this.loadLampModel();
    this._setupScrollListener();
    this._setupParallaxListener();
    this._setupResizeHandler();
    if (!this.isSecondary) {
      this.setBackdropColor(this.isLampOn ? this.currentColorKey : 'gallery');
      document.body.classList.toggle('lamp-on', this.isLampOn);
      document.documentElement.classList.toggle('lamp-on', this.isLampOn);
      document.querySelectorAll('#lamp-toggle-btn .lamp-toggle-text, #tool-lamp-toggle .lamp-toggle-text').forEach(el => {
        el.textContent = this.isLampOn ? 'Lamp On' : 'Lamp Off';
      });
      document.querySelectorAll('.touch-illuminate-widget, .lamp-toggle, #tool-lamp-toggle').forEach(btn => {
        btn.classList.toggle('is-active', this.isLampOn);
        btn.setAttribute('aria-pressed', this.isLampOn);
      });
      const initColorCfg = this.lampColors[this.currentColorKey];
      if (initColorCfg) {
        document.querySelectorAll('.lamp-color-dot, [data-lamp-color]').forEach(dot => {
          dot.classList.toggle('is-active', dot.dataset.lampColor === this.currentColorKey);
        });
        document.querySelectorAll('#kelvin-label, #current-color-label, .current-color-name').forEach(label => {
          label.textContent = initColorCfg.name;
        });
      }
      const initPct = Math.round(this.brightness * 100);
      document.querySelectorAll('.brightness-level-label').forEach(el => {
        el.textContent = `${initPct}%`;
      });
      document.querySelectorAll('.brightness-step-btn').forEach(btn => {
        const val = parseFloat(btn.dataset.brightness);
        btn.classList.toggle('is-active', Math.abs(val - this.brightness) < 0.05);
      });
    } else if ('IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          this.isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.05 });
      visObserver.observe(this.canvas);
    }
    this.animate();

    console.log('[mhasmic] 3D Engine online for canvas#' + this.canvasId);
  }

  /* ── Canvas ── */
  _setupCanvas() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas) {
      console.warn(`[mhasmic] Canvas #${this.canvasId} not found in DOM`);
      return;
    }
    this.canvas.style.userSelect = 'none';
    this.canvas.style.webkitUserSelect = 'none';
    this.canvas.setAttribute('draggable', 'false');
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('dragstart', (e) => e.preventDefault());
  }

  /* ── Renderer ── */
  _setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.clientWidth || 600;
    const h = rect.height || this.canvas.clientHeight || 500;
    this.renderer.setSize(w, h, false);

    if (THREE.SRGBColorSpace !== undefined) {
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding !== undefined) {
      this.renderer.outputEncoding = THREE.sRGBEncoding;
    }

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);
  }

  /* ── Scene & Clock ── */
  _setupScene() {
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();
  }

  /* ── Camera ── */
  _setupCamera() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.clientWidth || 600;
    const h = rect.height || this.canvas.clientHeight || 500;
    this.camera = new THREE.PerspectiveCamera(39, (w || 1) / (h || 1), 0.1, 50);
    this.camera.position.copy(this.defaultCamPos);
    this.camera.lookAt(this.defaultTarget);
  }

  /* ── Lighting Architecture ── */
  _setupLights() {
    const activeColor = this.lampColors[this.currentColorKey] || this.lampColors.amber;

    // 1. Ambient Light — warm ivory foundation (kept balanced so wave shadows stay crisp)
    this.ambientLight = new THREE.AmbientLight(0xFDF8F3, this.isLampOn ? 0.30 : 0.65);
    this.scene.add(this.ambientLight);

    // 2. Key Light — strong editorial studio light (carves cellular wave ridges & valleys)
    this.keyLight = new THREE.DirectionalLight(0xFFF3E5, this.isLampOn ? 1.12 : 1.30);
    this.keyLight.position.set(3.5, 5.0, 3.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 15;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    // 3. Fill Light — soft caramel bounce from low opposite angle
    this.fillLight = new THREE.DirectionalLight(0xC29B7A, this.isLampOn ? 0.38 : 0.45);
    this.fillLight.position.set(-3.5, 1.5, -2.5);
    this.scene.add(this.fillLight);

    // 4. Rim Light — highlights the cellular wave sculpted contours
    this.rimLight = new THREE.DirectionalLight(0xE0D0C0, this.isLampOn ? 1.28 : 0.70);
    this.rimLight.position.set(0, 4.0, -4.0);
    this.scene.add(this.rimLight);

    // 5. Lamp Internal Point Light — luminous warmth inside shade (keeps brass/wood clean)
    this.lampLight = new THREE.PointLight(activeColor.hex, this.isLampOn ? 2.2 : 0, 6.5, 1.9);
    this.lampLight.position.set(0, -0.38, 0);
    this.lampLight.castShadow = true;
    this.scene.add(this.lampLight);

    // 6. Tabletop Downward Light Spill (rich pool on table)
    this.tableLight = new THREE.PointLight(activeColor.hex, this.isLampOn ? 1.7 : 0, 3.0, 1.9);
    this.tableLight.position.set(0, -0.68, 0);
    this.scene.add(this.tableLight);
  }

  /* ── Damped Orbit Controls ── */
  _setupControls() {
    if (typeof THREE.OrbitControls !== 'undefined') {
      this.controls = new THREE.OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.target.copy(this.defaultTarget);
      this.controls.enableZoom = false; // Disable wheel zoom so the webpage scrolls smoothly from the hero section
      this.controls.enablePan = false;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.02; // Stops cleanly above table, never flips under
      this.controls.minPolarAngle = Math.PI / 2 - 0.38; // Elegant studio perspective (~68°), never cuts canopy
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 0.75;
    }
  }

  /* ─────────────────────────────────────────────
     LOAD PROTECTED 3D SCULPTURE
     Streams encrypted binary payload and parses in memory
     ───────────────────────────────────────────── */
  loadLampModel(customPath) {
    if (this.lampGroup) {
      this.scene.remove(this.lampGroup);
    }
    this.lampGroup = new THREE.Group();
    this.scene.add(this.lampGroup);

    const modelKey = customPath || (this.canvas && this.canvas.dataset.model) || 'lumina-sahara';

    // Check if custom zoom distance is calibrated on canvas
    if (this.canvas && this.canvas.dataset.zoom) {
      const customZoom = parseFloat(this.canvas.dataset.zoom);
      if (!isNaN(customZoom) && customZoom > 0) {
        this.defaultCamPos.z = customZoom;
        if (this.camera) this.camera.position.z = customZoom;
      }
    }

    if (typeof THREE.GLTFLoader !== 'undefined') {
      fetchProtectedModelBuffer(modelKey)
        .then((glbBuffer) => {
          const loader = new THREE.GLTFLoader();
          const wipeBuffer = () => {
            try { new Uint8Array(glbBuffer).fill(0); } catch (e) {}
          };

          loader.parse(
            glbBuffer,
            '',
            (gltf) => {
              wipeBuffer();
              const model = gltf.scene;
              this.isGLBLoaded = true;

              // Search and isolate architectural nodes
              this.shadeGroup = null;
              this.baseGroup = null;

              model.traverse((child) => {
                if (child.userData) child.userData = {};
                if (child.isMesh) {
                  child.castShadow = true;
                  child.receiveShadow = true;

                  // Polish materials for luxury lighting
                  if (child.material) {
                    child.material.roughness = Math.max(child.material.roughness, 0.25);
                    child.material.envMapIntensity = 1.0;
                    child.material.needsUpdate = true;
                  }
                }

                // Node matching
                if (child.name === 'Lamp_Shade_Lower_Or_Full') {
                  this.shadeGroup = child;
                  this.shadeOriginalY = child.position.y;
                } else if (child.name === 'Lamp_Pedestal_Stand_And_Bulb') {
                  this.baseGroup = child;
                }
              });

              // Fallback if shade node not named explicitly
              if (!this.shadeGroup && model.children.length > 0) {
                this.shadeGroup = model.children[0];
                this.shadeOriginalY = this.shadeGroup.position.y;
              }

              // Isolate shade meshes and apply realistic translucent cellular wave material
              this.shadeMeshes = [];
              const activeColor = this.lampColors[this.currentColorKey] || this.lampColors.amber;
              const shadeTex = this._getShadeGlowTexture(this.currentColorKey);

              if (this.shadeGroup) {
                this.shadeGroup.traverse((child) => {
                  if (child.isMesh && child.geometry) {
                    // Generate cylindrical UV mapping for physical vertical light gradient
                    if (!child.geometry.attributes.uv) {
                      const pos = child.geometry.attributes.position;
                      let minY = Infinity, maxY = -Infinity;
                      for (let i = 0; i < pos.count; i++) {
                        const y = pos.getY(i);
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                      }
                      const rangeY = (maxY - minY) || 1;
                      const uvs = new Float32Array(pos.count * 2);
                      for (let i = 0; i < pos.count; i++) {
                        const x = pos.getX(i);
                        const y = pos.getY(i);
                        const z = pos.getZ(i);
                        const u = Math.atan2(z, x) / (2 * Math.PI) + 0.5;
                        const v = (y - minY) / rangeY;
                        uvs[i * 2] = u;
                        uvs[i * 2 + 1] = v;
                      }
                      child.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
                    }

                    // Hyper-realistic translucent cellular wave material (bright luminous glow + sharp 3D pattern)
                    const litTint = new THREE.Color(0xEFE1D0).lerp(new THREE.Color(activeColor.baseColorHex), 0.28);
                    child.material = new THREE.MeshStandardMaterial({
                      color: this.isLampOn ? litTint : new THREE.Color(0xF4EFE6),
                      roughness: this.isLampOn ? 0.50 : 0.65,
                      metalness: 0.02,
                      emissive: new THREE.Color(0xFFFFFF),
                      emissiveMap: shadeTex,
                      emissiveIntensity: this.isLampOn ? 1.02 : 0,
                      side: THREE.DoubleSide
                    });
                    child.material.needsUpdate = true;
                    this.shadeMeshes.push(child);
                  }
                });
              }

              // Search base group for bulb node and polish brass/wood materials
              this.bulbMeshes = [];
              if (this.baseGroup) {
                this.baseGroup.traverse((child) => {
                  if (child.isMesh && child.material) {
                    const c = child.material.color;
                    const isBulb = child.name.toLowerCase().includes('bulb') ||
                      (c && c.r > 0.95 && c.g > 0.60 && c.g < 0.72 && c.b > 0.30 && c.b < 0.40);
                    if (isBulb) {
                      child.material = child.material.clone();
                      child.material.emissive = new THREE.Color(activeColor.hex);
                      child.material.emissiveIntensity = this.isLampOn ? 2.0 : 0;
                      this.bulbMeshes.push(child);
                    } else if (c && c.r > 0.8 && c.g > 0.65 && c.b < 0.3) {
                      // Polished artisan brass collar & fittings
                      child.material = child.material.clone();
                      child.material.metalness = 0.92;
                      child.material.roughness = 0.20;
                      child.material.envMapIntensity = 1.2;
                    } else if (c && c.r < 0.2 && c.g < 0.1) {
                      // Dark turned American walnut wood stem
                      child.material = child.material.clone();
                      child.material.metalness = 0.04;
                      child.material.roughness = 0.60;
                    }
                  }
                });
              }

              // 1. Pre-scale model to target ~1.75 units world height (large sculptural presence inside canvas)
              const rawBbox = new THREE.Box3().setFromObject(model);
              const rawSize = rawBbox.getSize(new THREE.Vector3());
              const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
              this.modelScaleFactor = 1.75 / maxDim;
              model.scale.setScalar(this.modelScaleFactor);

              // 2. Center model so its center sits at (0, 0, 0)
              const scaledBbox = new THREE.Box3().setFromObject(model);
              const scaledCenter = scaledBbox.getCenter(new THREE.Vector3());
              model.position.x = -scaledCenter.x;
              model.position.y = -scaledCenter.y;
              model.position.z = -scaledCenter.z;

              this.lampGroup.add(model);

              // Compute final bounding box for light placement and table building
              const finalBbox = new THREE.Box3().setFromObject(this.lampGroup);

              // Position inner lamp lights inside center of shade (avoids overexposing base)
              if (this.lampLight) {
                this.lampLight.position.set(0, finalBbox.min.y + 0.55, 0);
              }
              if (this.tableLight) {
                this.tableLight.position.set(0, finalBbox.min.y + 0.04, 0);
              }

              // Build solid artisan furniture table under lamp foot
              this._buildTable(finalBbox.min.y);

              // Apply calibrated studio framing (default zoom 3.7 desktop, scaled for narrower viewports)
              this._updateDesktopFraming(true);

              console.log('[mhasmic] Protected 3D sculpture initialized.');
              window.dispatchEvent(new CustomEvent('mhasmic:modelLoaded', { detail: { name: 'Lumina Sahara' } }));
            },
            (error) => {
              wipeBuffer();
              console.warn('[mhasmic] Error parsing protected sculpture, using procedural sculpt:', error);
              this._buildFallbackProceduralLamp();
            }
          );
        })
        .catch((error) => {
          console.warn('[mhasmic] Protected stream unavailable, falling back to procedural sculpt:', error);
          this._buildFallbackProceduralLamp();
        });
    } else {
      this._buildFallbackProceduralLamp();
    }
  }

  /* ── Procedural Fallback (If GLB ever fails) ── */
  _buildFallbackProceduralLamp() {
    const pts = [
      new THREE.Vector2(0.04, 0.00),
      new THREE.Vector2(0.12, 0.15),
      new THREE.Vector2(0.24, 0.35),
      new THREE.Vector2(0.42, 0.65),
      new THREE.Vector2(0.62, 1.00),
      new THREE.Vector2(0.78, 1.40),
      new THREE.Vector2(0.85, 1.70)
    ];
    const shadeGeo = new THREE.LatheGeometry(pts, 32);
    const shadeMat = new THREE.MeshPhysicalMaterial({
      color: 0xF5EED8,
      roughness: 0.85,
      metalness: 0,
      side: THREE.DoubleSide
    });
    this.shadeGroup = new THREE.Mesh(shadeGeo, shadeMat);
    this.shadeGroup.position.set(0, 0.85, 0);
    this.shadeOriginalY = 0.85;
    this.shadeMeshes = [this.shadeGroup];

    const stemGeo = new THREE.CylinderGeometry(0.08, 0.12, 1.8, 24);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4A3728, roughness: 0.9 });
    const stem = new THREE.Mesh(stemGeo, woodMat);
    stem.position.set(0, 0, 0);

    const baseGeo = new THREE.CylinderGeometry(0.38, 0.42, 0.08, 32);
    const foot = new THREE.Mesh(baseGeo, woodMat);
    foot.position.set(0, -0.9, 0);

    this.baseGroup = new THREE.Group();
    this.baseGroup.add(stem);
    this.baseGroup.add(foot);

    this.lampGroup.add(this.shadeGroup);
    this.lampGroup.add(this.baseGroup);
    this._buildTable(-0.95);
  }

  /* ── Dynamic Subsurface Translucent Gradient Generator ── */
  _getShadeGlowTexture(colorKey) {
    if (!this.shadeTextures) this.shadeTextures = {};
    if (this.shadeTextures[colorKey]) return this.shadeTextures[colorKey];

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Pre-fill pure black so alpha falloff genuinely fades to zero emission (preserves 3D pattern)
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 512);

    // In Three.js default texture mapping (flipY=true):
    // Canvas y = 512 corresponds to v = 0.0 (bottom base touching the pedestal)
    // Canvas y = 0 corresponds to v = 1.0 (top crown rim)
    const grad = ctx.createLinearGradient(0, 512, 0, 0);
    const c = this.lampColors[colorKey] || this.lampColors.amber;

    // Multi-stop physical absorption & internal light emission profile
    grad.addColorStop(0.00, c.coreRgb || 'rgba(255, 245, 215, 0.92)');
    grad.addColorStop(0.08, c.radiantRgb || 'rgba(255, 180, 50, 0.85)');
    grad.addColorStop(0.24, c.bodyRgb || 'rgba(255, 107, 26, 0.68)');
    grad.addColorStop(0.48, c.midRgb || 'rgba(235, 85, 15, 0.42)');
    grad.addColorStop(0.72, c.upperRgb || 'rgba(195, 65, 12, 0.22)');
    grad.addColorStop(0.90, c.topRgb || 'rgba(140, 45, 10, 0.10)');
    grad.addColorStop(1.00, c.rimRgb || 'rgba(80, 30, 8, 0.05)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    this.shadeTextures[colorKey] = tex;
    return tex;
  }

  _createTableGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 15, 256, 256, 254);
    // Center under lamp foot (subtle warm reflection)
    grad.addColorStop(0.00, 'rgba(255, 255, 255, 0.35)');
    // Foot perimeter rim (radiant hot ring spill matching prototype photo)
    grad.addColorStop(0.18, 'rgba(255, 255, 255, 1.00)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.90)');
    // Mid pool reflection
    grad.addColorStop(0.48, 'rgba(255, 255, 255, 0.52)');
    grad.addColorStop(0.70, 'rgba(255, 255, 255, 0.22)');
    grad.addColorStop(0.88, 'rgba(255, 255, 255, 0.06)');
    grad.addColorStop(1.00, 'rgba(255, 255, 255, 0.00)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  /* ─────────────────────────────────────────────
     ARTISAN TABLE PEDESTAL (Grounded Physicality)
     Creates a solid turned walnut furniture table directly beneath lamp
     ───────────────────────────────────────────── */
  _buildTable(bottomY = -1.0) {
    if (this.tableGroup) {
      this.scene.remove(this.tableGroup);
    }
    this.tableGroup = new THREE.Group();

    // 1. Table Top — Round solid American walnut tabletop with beveled edge
    const tableRadius = 0.90;
    const tableThickness = 0.06;
    const tableTopGeo = new THREE.CylinderGeometry(tableRadius, tableRadius, tableThickness, 64);

    // Procedural warm walnut grain texture with growth rings and organic grain fibers
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2C2018';
    ctx.fillRect(0, 0, 512, 512);
    // Concentric growth rings
    for (let r = 16; r < 500; r += 12) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.strokeStyle = (r % 24 === 0) ? '#201610' : '#38281E';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Radial grain fibers
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      const len = 200 + Math.random() * 56;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.cos(a) * len, 256 + Math.sin(a) * len);
      ctx.strokeStyle = (Math.random() > 0.5) ? 'rgba(56, 40, 30, 0.15)' : 'rgba(25, 18, 14, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    const woodTexture = new THREE.CanvasTexture(canvas);

    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x3A2A20,
      map: woodTexture,
      roughness: 0.35,
      metalness: 0.08
    });

    const tableTop = new THREE.Mesh(tableTopGeo, tableMat);
    tableTop.position.set(0, bottomY - (tableThickness / 2) + 0.005, 0);
    tableTop.receiveShadow = true;
    tableTop.castShadow = true;
    this.tableGroup.add(tableTop);

    // 2. Brass Inlay Ring on Table Rim
    const ringGeo = new THREE.TorusGeometry(tableRadius - 0.035, 0.012, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xC29B7A,
      metalness: 0.92,
      roughness: 0.18
    });
    const brassRing = new THREE.Mesh(ringGeo, ringMat);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.set(0, bottomY + 0.008, 0);
    this.tableGroup.add(brassRing);

    // 3. Central Fluted Turned Walnut Pedestal Base under table (Sculptural Chalice Pedestal)
    const columnGeo = new THREE.CylinderGeometry(0.24, 0.38, 1.0, 32);
    const columnMat = new THREE.MeshStandardMaterial({
      color: 0x1E140F,
      roughness: 0.65,
      metalness: 0.10
    });
    const column = new THREE.Mesh(columnGeo, columnMat);
    column.position.set(0, bottomY - (tableThickness / 2) - 0.5, 0);
    column.receiveShadow = true;
    this.tableGroup.add(column);

    // 4. Contact shadow disk directly under the lamp foot
    const shadowGeo = new THREE.RingGeometry(0.01, 0.30, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0C0806,
      transparent: true,
      opacity: 0.60,
      side: THREE.DoubleSide
    });
    const shadowDisk = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisk.rotation.x = -Math.PI / 2;
    shadowDisk.position.set(0, bottomY + 0.009, 0);
    this.tableGroup.add(shadowDisk);

    // 5. Soft radial light pool on table surface (matches physical reflection in photos)
    const glowGeo = new THREE.PlaneGeometry(1.76, 1.76);
    const activeColor = this.lampColors[this.currentColorKey] || this.lampColors.amber;
    this.tableGlowMat = new THREE.MeshBasicMaterial({
      color: activeColor.hex,
      map: this._createTableGlowTexture(),
      transparent: true,
      opacity: this.isLampOn ? 0.85 : 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const tableGlow = new THREE.Mesh(glowGeo, this.tableGlowMat);
    tableGlow.rotation.x = -Math.PI / 2;
    tableGlow.position.set(0, bottomY + 0.010, 0);
    this.tableGroup.add(tableGlow);

    this.scene.add(this.tableGroup);
  }

  /* ─────────────────────────────────────────────
     EXPLODED ATELIER VIEW
     Lifts the cellular wave shade to reveal internal assembly
     ───────────────────────────────────────────── */
  explodeShade() {
    if (!this.shadeGroup) return;
    this.isExploded = true;
    const liftAmount = 0.18 / (this.modelScaleFactor || 1);
    const targetY = (this.shadeOriginalY !== undefined ? this.shadeOriginalY : 0) + liftAmount;

    if (typeof gsap !== 'undefined' && gsap.to) {
      gsap.to(this.shadeGroup.position, {
        y: targetY,
        duration: 1.4,
        ease: 'power2.inOut'
      });
    } else {
      this.shadeGroup.position.y = targetY;
    }

    this._updateExplodeButtonUI(true);
    window.dispatchEvent(new CustomEvent('mhasmic:explode', { detail: { exploded: true } }));
  }

  collapseShade() {
    if (!this.shadeGroup) return;
    this.isExploded = false;
    const targetY = (this.shadeOriginalY !== undefined ? this.shadeOriginalY : 0);

    if (typeof gsap !== 'undefined' && gsap.to) {
      gsap.to(this.shadeGroup.position, {
        y: targetY,
        duration: 1.2,
        ease: 'power2.inOut'
      });
    } else {
      this.shadeGroup.position.y = targetY;
    }

    this._updateExplodeButtonUI(false);
    window.dispatchEvent(new CustomEvent('mhasmic:explode', { detail: { exploded: false } }));
  }

  toggleExplode() {
    this.isExploded ? this.collapseShade() : this.explodeShade();
  }

  _updateExplodeButtonUI(exploded) {
    document.querySelectorAll('.btn-explode, #explode-toggle-btn').forEach(btn => {
      btn.classList.toggle('is-active', exploded);
      const textEl = btn.querySelector('.btn-label') || btn;
      textEl.textContent = exploded ? 'Assemble' : 'Explode';
    });
  }

  /* ─────────────────────────────────────────────
     INTERACTIVE CAPACITIVE LIGHTING (ON / OFF)
     ───────────────────────────────────────────── */
  toggleLampLight(forceState = null) {
    this.isLampOn = forceState !== null ? forceState : !this.isLampOn;

    const activeColor = this.lampColors[this.currentColorKey] || this.lampColors.amber;
    const b = this.brightness !== undefined ? this.brightness : 1.0;
    const targetLampLight = this.isLampOn ? 2.2 * b : 0;
    const targetTableLight = this.isLampOn ? 1.7 * b : 0;
    const targetKey = this.isLampOn ? 1.12 : 1.30;
    const targetAmbient = this.isLampOn ? 0.30 : 0.65;
    const targetFill = this.isLampOn ? 0.38 : 0.45;
    const targetRim = this.isLampOn ? 1.28 : 0.70;
    const shadeIntensity = this.isLampOn ? 1.02 * b : 0;
    const tableGlowOpacity = this.isLampOn ? 0.85 * b : 0;
    const bulbIntensity = this.isLampOn ? 2.4 * b : 0;

    const shadeTex = this._getShadeGlowTexture(this.currentColorKey);

    if (typeof gsap !== 'undefined' && gsap.to) {
      if (this.lampLight) {
        gsap.to(this.lampLight, { intensity: targetLampLight, duration: 0.8, ease: 'power2.out' });
      }
      if (this.tableLight) {
        gsap.to(this.tableLight, { intensity: targetTableLight, duration: 0.8, ease: 'power2.out' });
      }
      if (this.keyLight) {
        gsap.to(this.keyLight, { intensity: targetKey, duration: 0.8 });
      }
      if (this.ambientLight) {
        gsap.to(this.ambientLight, { intensity: targetAmbient, duration: 0.8 });
      }
      if (this.fillLight) {
        gsap.to(this.fillLight, { intensity: targetFill, duration: 0.8 });
      }
      if (this.rimLight) {
        gsap.to(this.rimLight, { intensity: targetRim, duration: 0.8 });
      }
    } else {
      if (this.lampLight) this.lampLight.intensity = targetLampLight;
      if (this.tableLight) this.tableLight.intensity = targetTableLight;
      if (this.keyLight) this.keyLight.intensity = targetKey;
      if (this.ambientLight) this.ambientLight.intensity = targetAmbient;
      if (this.fillLight) this.fillLight.intensity = targetFill;
      if (this.rimLight) this.rimLight.intensity = targetRim;
    }

    // Translucent shade internal glow (emissive map & sculpted matte shading)
    if (this.shadeMeshes && this.shadeMeshes.length > 0) {
      const litTint = new THREE.Color(0xEFE1D0).lerp(new THREE.Color(activeColor.baseColorHex), 0.28);
      const targetColor = this.isLampOn ? litTint : new THREE.Color(0xF4EFE6);
      const targetRoughness = this.isLampOn ? 0.50 : 0.65;
      this.shadeMeshes.forEach(mesh => {
        if (mesh.material) {
          mesh.material.emissiveMap = shadeTex;
          mesh.material.emissive.setHex(0xFFFFFF);
          if (typeof gsap !== 'undefined' && gsap.to) {
            gsap.to(mesh.material, {
              emissiveIntensity: shadeIntensity,
              roughness: targetRoughness,
              duration: 0.8,
              ease: 'power2.out'
            });
            gsap.to(mesh.material.color, {
              r: targetColor.r,
              g: targetColor.g,
              b: targetColor.b,
              duration: 0.8
            });
          } else {
            mesh.material.emissiveIntensity = shadeIntensity;
            mesh.material.roughness = targetRoughness;
            mesh.material.color.copy(targetColor);
          }
          mesh.material.needsUpdate = true;
        }
      });
    }

    // Bulb mesh illumination
    if (this.bulbMeshes && this.bulbMeshes.length > 0) {
      this.bulbMeshes.forEach(mesh => {
        if (mesh.material) {
          mesh.material.emissive.setHex(activeColor.hex);
          if (typeof gsap !== 'undefined' && gsap.to) {
            gsap.to(mesh.material, { emissiveIntensity: bulbIntensity, duration: 0.8, ease: 'power2.out' });
          } else {
            mesh.material.emissiveIntensity = bulbIntensity;
          }
        }
      });
    }

    // Table ambient reflection glow
    if (this.tableGlowMat) {
      this.tableGlowMat.color.setHex(activeColor.hex);
      if (typeof gsap !== 'undefined' && gsap.to) {
        gsap.to(this.tableGlowMat, { opacity: tableGlowOpacity, duration: 0.8, ease: 'power2.out' });
      } else {
        this.tableGlowMat.opacity = tableGlowOpacity;
      }
    }

    if (!this.isSecondary) {
      // Toggle document theme class for cinematic dark transition
      document.body.classList.toggle('lamp-on', this.isLampOn);
      document.documentElement.classList.toggle('lamp-on', this.isLampOn);

      // Update UI indicators
      document.querySelectorAll('#lamp-toggle-btn .lamp-toggle-text').forEach(el => {
        el.textContent = this.isLampOn ? 'Lamp On' : 'Lamp Off';
      });
      document.querySelectorAll('[data-lamp-status]').forEach(el => {
        el.textContent = this.isLampOn ? `Lamp On (${activeColor.name})` : 'Lamp Off (Gallery Light)';
      });
      document.querySelectorAll('#tool-lamp-toggle .lamp-toggle-text').forEach(el => {
        el.textContent = this.isLampOn ? 'Lamp On' : 'Lamp Off';
      });

      document.querySelectorAll('.touch-illuminate-widget, .lamp-toggle, #tool-lamp-toggle').forEach(btn => {
        btn.classList.toggle('is-active', this.isLampOn);
        btn.setAttribute('aria-pressed', this.isLampOn);
      });

      this.setBackdropColor(this.isLampOn ? this.currentColorKey : 'gallery');
      try { localStorage.setItem('mhasmic_lamp_on', JSON.stringify(this.isLampOn)); } catch (e) {}

      window.dispatchEvent(new CustomEvent('mhasmic:lampToggled', { detail: { isOn: this.isLampOn, color: this.currentColorKey } }));
    }
  }

  /* ─────────────────────────────────────────────
     ARTISAN ILLUMINATION COLOR SPECTRUM
     Changes the physical illumination color of the lamp shade & environment
     (Amber, Crimson, Magenta, Azure, Gold, Emerald — matches physical prototype)
     ───────────────────────────────────────────── */
  setLampColor(colorKey) {
    if (!this.lampColors[colorKey]) colorKey = 'amber';
    this.currentColorKey = colorKey;
    const c = this.lampColors[colorKey];

    // If lamp is currently off, illuminate it
    if (!this.isLampOn) {
      this.toggleLampLight(true);
      return;
    }

    // 1. Point Light Color & Intensity
    if (this.lampLight) {
      this.lampLight.intensity = 2.2;
      if (typeof gsap !== 'undefined' && gsap.to) {
        gsap.to(this.lampLight.color, {
          r: ((c.hex >> 16) & 255) / 255,
          g: ((c.hex >> 8) & 255) / 255,
          b: (c.hex & 255) / 255,
          duration: 0.6
        });
      } else {
        this.lampLight.color.setHex(c.hex);
      }
    }

    if (this.tableLight) {
      this.tableLight.intensity = 1.7;
      if (typeof gsap !== 'undefined' && gsap.to) {
        gsap.to(this.tableLight.color, {
          r: ((c.hex >> 16) & 255) / 255,
          g: ((c.hex >> 8) & 255) / 255,
          b: (c.hex & 255) / 255,
          duration: 0.6
        });
      } else {
        this.tableLight.color.setHex(c.hex);
      }
    }

    // 2. Translucent Shade Internal Glow (luminous tint + sculpted cellular wave detail)
    const shadeTex = this._getShadeGlowTexture(colorKey);
    if (this.shadeMeshes && this.shadeMeshes.length > 0) {
      const targetColor = new THREE.Color(0xEFE1D0).lerp(new THREE.Color(c.baseColorHex), 0.28);
      this.shadeMeshes.forEach(mesh => {
        if (mesh.material) {
          mesh.material.emissiveMap = shadeTex;
          mesh.material.emissive.setHex(0xFFFFFF);
          if (typeof gsap !== 'undefined' && gsap.to) {
            gsap.to(mesh.material, { emissiveIntensity: 1.02, duration: 0.6 });
            gsap.to(mesh.material.color, {
              r: targetColor.r,
              g: targetColor.g,
              b: targetColor.b,
              duration: 0.6
            });
          } else {
            mesh.material.emissiveIntensity = 1.02;
            mesh.material.color.copy(targetColor);
          }
          mesh.material.needsUpdate = true;
        }
      });
    }

    // 3. Bulb mesh internal brilliance
    if (this.bulbMeshes && this.bulbMeshes.length > 0) {
      this.bulbMeshes.forEach(mesh => {
        if (mesh.material) {
          mesh.material.emissive.setHex(c.hex);
          mesh.material.emissiveIntensity = 2.4;
        }
      });
    }

    // 4. Table Light Reflection Pool
    if (this.tableGlowMat) {
      this.tableGlowMat.color.setHex(c.hex);
      if (typeof gsap !== 'undefined' && gsap.to) {
        gsap.to(this.tableGlowMat, { opacity: 0.85, duration: 0.6 });
      } else {
        this.tableGlowMat.opacity = 0.85;
      }
    }

    if (!this.isSecondary) {
      // 5. Backdrop Wall Niche Dynamic Lighting
      this.setBackdropColor(colorKey);

      // 6. Update UI Button States & Labels
      document.querySelectorAll('.lamp-color-dot, [data-lamp-color]').forEach(dot => {
        dot.classList.toggle('is-active', dot.dataset.lampColor === colorKey);
      });

      document.querySelectorAll('#kelvin-label, #current-color-label, .current-color-name').forEach(label => {
        label.textContent = c.name;
      });

      document.querySelectorAll('#lamp-toggle-btn .lamp-toggle-text').forEach(el => {
        el.textContent = 'Lamp On';
      });
      document.querySelectorAll('[data-lamp-status]').forEach(el => {
        el.textContent = `Lamp On (${c.name})`;
      });
      document.querySelectorAll('#tool-lamp-toggle .lamp-toggle-text').forEach(el => {
        el.textContent = 'Lamp On';
      });
      try { localStorage.setItem('mhasmic_lamp_color', JSON.stringify(colorKey)); } catch (e) {}

      window.dispatchEvent(new CustomEvent('mhasmic:colorChanged', { detail: { color: colorKey, config: c } }));
    }
  }

  /* ── Cycle to Next Illumination Color in the Spectrum ── */
  cycleNextColor() {
    const keys = Object.keys(this.lampColors);
    const currIdx = keys.indexOf(this.currentColorKey);
    const nextIdx = (currIdx + 1) % keys.length;
    this.setLampColor(keys[nextIdx]);
  }

  /* ── One-Touch Brightness Control (0.25 to 1.0) ── */
  setBrightness(level = 1.0) {
    this.brightness = Math.max(0.25, Math.min(1.0, parseFloat(level) || 1.0));
    if (!this.isLampOn) {
      this.toggleLampLight(true);
    } else {
      const b = this.brightness;
      if (this.lampLight) {
        if (typeof gsap !== 'undefined' && gsap.to) gsap.to(this.lampLight, { intensity: 2.2 * b, duration: 0.35 });
        else this.lampLight.intensity = 2.2 * b;
      }
      if (this.tableLight) {
        if (typeof gsap !== 'undefined' && gsap.to) gsap.to(this.tableLight, { intensity: 1.7 * b, duration: 0.35 });
        else this.tableLight.intensity = 1.7 * b;
      }
      if (this.shadeMeshes) {
        this.shadeMeshes.forEach(mesh => {
          if (mesh.material) {
            if (typeof gsap !== 'undefined' && gsap.to) gsap.to(mesh.material, { emissiveIntensity: 1.02 * b, duration: 0.35 });
            else mesh.material.emissiveIntensity = 1.02 * b;
          }
        });
      }
      if (this.bulbMeshes) {
        this.bulbMeshes.forEach(mesh => {
          if (mesh.material) mesh.material.emissiveIntensity = 2.4 * b;
        });
      }
      if (this.tableGlowMat) {
        if (typeof gsap !== 'undefined' && gsap.to) gsap.to(this.tableGlowMat, { opacity: 0.85 * b, duration: 0.35 });
        else this.tableGlowMat.opacity = 0.85 * b;
      }
    }

    if (!this.isSecondary) {
      // Update brightness UI controls
      const pct = Math.round(this.brightness * 100);
      document.querySelectorAll('.brightness-level-label').forEach(el => {
        el.textContent = `${pct}%`;
      });
      document.querySelectorAll('.brightness-step-btn').forEach(btn => {
        const val = parseFloat(btn.dataset.brightness);
        btn.classList.toggle('is-active', Math.abs(val - this.brightness) < 0.05);
      });
      try { localStorage.setItem('mhasmic_lamp_brightness', JSON.stringify(this.brightness)); } catch (e) {}
      window.dispatchEvent(new CustomEvent('mhasmic:brightnessChanged', { detail: { brightness: this.brightness } }));
    }
  }

  cycleBrightness() {
    const steps = [1.0, 0.75, 0.5, 0.25];
    let idx = steps.findIndex(s => Math.abs(s - (this.brightness || 1.0)) < 0.05);
    const nextIdx = (idx + 1) % steps.length;
    this.setBrightness(steps[nextIdx]);
  }

  /* ── Kelvin Warmth Selector (Preserves test suite compatibility) ── */
  setKelvinWarmth(kelvin = 2200) {
    this.currentKelvin = kelvin;
    if (kelvin === 2700) {
      this.setLampColor('gold');
    } else {
      this.setLampColor('amber');
    }
  }

  /* ─────────────────────────────────────────────
     STAGE BACKDROP / AMBIENCE COLOR SWITCHER
     Changes the dynamic background color / halo behind the 3D lamp
     ───────────────────────────────────────────── */
  setBackdropColor(theme = 'gallery') {
    if (this.isSecondary) return;
    const backdropEl = document.getElementById('hero-stage-backdrop');
    const productStageEl = document.getElementById('product-3d-stage');
    if (!backdropEl && !productStageEl) return;

    const c = this.lampColors[theme] || (this.isLampOn ? this.lampColors[this.currentColorKey] : null);

    if (productStageEl) {
      if (this.isLampOn && c) {
        const rgb = c.rgb || '255, 107, 26';
        productStageEl.style.background = `radial-gradient(circle at 50% 44%, rgba(${rgb}, 0.30) 0%, rgba(${rgb}, 0.12) 38%, rgba(26, 19, 16, 0.96) 76%)`;
        productStageEl.style.borderColor = `rgba(${rgb}, 0.40)`;
        productStageEl.style.boxShadow = `inset 0 0 60px rgba(${rgb}, 0.14)`;
      } else {
        productStageEl.style.background = 'radial-gradient(circle at 50% 45%, rgba(217, 117, 50, 0.08) 0%, rgba(251, 249, 246, 0.95) 72%)';
        productStageEl.style.borderColor = 'rgba(194, 155, 122, 0.28)';
        productStageEl.style.boxShadow = 'none';
      }
    }

    if (backdropEl) {
      if (this.isLampOn && c) {
        const rgb = c.rgb || '255, 107, 26';
        // Concave Architectural Wall Niche background (illuminated core, dark recessed perimeter)
        backdropEl.style.background = `radial-gradient(circle at 50% 46%, rgba(${rgb}, 0.50) 0%, rgba(${rgb}, 0.22) 42%, rgba(26, 19, 16, 0.88) 68%, rgba(14, 10, 9, 0.98) 100%)`;
        backdropEl.style.borderColor = `rgba(${rgb}, 0.60)`;
        // Dynamic multi-layer Wall Niche Box-Shadow (Depth cavity, lamp bounce, lateral shadow beside lamp, room bloom)
        backdropEl.style.boxShadow = [
          `0 0 140px rgba(${rgb}, 0.50)`,
          `0 28px 70px rgba(0, 0, 0, 0.80)`,
          `0 0 0 1.5px rgba(${rgb}, 0.40)`,
          `inset 0 45px 65px rgba(0, 0, 0, 0.88)`,
          `inset -40px -65px 220px rgba(${rgb}, 0.55)`,
          `inset -35px -45px 30px rgba(0, 0, 0, 0.78)`,
          `inset 30px 0 50px rgba(0, 0, 0, 0.74)`,
          `inset 0 -35px 50px rgba(0, 0, 0, 0.78)`,
          `inset 0 0 30px rgba(0, 0, 0, 0.82)`
        ].join(', ');
      } else {
        // Natural Gallery Light Architectural Wall Niche
        backdropEl.style.background = 'radial-gradient(circle at 50% 45%, rgba(245, 238, 230, 0.45) 0%, rgba(230, 220, 208, 0.35) 45%, rgba(42, 33, 30, 0.15) 75%, rgba(42, 33, 30, 0.28) 100%)';
        backdropEl.style.borderColor = 'rgba(194, 155, 122, 0.35)';
        backdropEl.style.boxShadow = [
          '0 20px 50px rgba(58, 46, 42, 0.08)',
          '0 0 0 1px rgba(194, 155, 122, 0.30)',
          'inset 0 30px 45px rgba(58, 46, 42, 0.28)',
          'inset -20px -30px 40px rgba(58, 46, 42, 0.20)',
          'inset 20px 0 35px rgba(58, 46, 42, 0.18)',
          'inset 0 -25px 35px rgba(58, 46, 42, 0.22)',
          'inset 0 0 20px rgba(58, 46, 42, 0.15)'
        ].join(', ');
      }
    }

    document.querySelectorAll('.ambience-dot').forEach(dot => {
      dot.classList.toggle('is-active', dot.dataset.bg === theme);
    });

    window.dispatchEvent(new CustomEvent('mhasmic:backdropChanged', { detail: { theme: theme } }));
  }

  /* ─────────────────────────────────────────────
     CAMERA RESET & AUTO ROTATION
     ───────────────────────────────────────────── */
  resetView() {
    if (!this.controls || !this.camera) return;

    this.controls.autoRotate = true;
    if (typeof gsap !== 'undefined' && gsap.killTweensOf) {
      gsap.killTweensOf(this.camera.position);
      gsap.killTweensOf(this.controls.target);
    }

    if (typeof gsap !== 'undefined' && gsap.to) {
      gsap.to(this.camera.position, {
        x: this.defaultCamPos.x,
        y: this.defaultCamPos.y,
        z: this.defaultCamPos.z,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: () => {
          this.camera.lookAt(this.controls.target);
        }
      });
      gsap.to(this.controls.target, {
        x: this.defaultTarget.x,
        y: this.defaultTarget.y,
        z: this.defaultTarget.z,
        duration: 0.95,
        ease: 'power3.inOut'
      });
    } else {
      this.camera.position.copy(this.defaultCamPos);
      this.controls.target.copy(this.defaultTarget);
      this.controls.update();
    }
  }

  /* ── Smooth Camera Presets for Product Inspection Views ── */
  focusView(preset = 'shade') {
    if (!this.controls || !this.camera) return;

    if (preset === 'shade') {
      this.resetView();
      return;
    }

    const presets = {
      base: {
        pos: new THREE.Vector3(0.45, -0.18, 2.25),
        target: new THREE.Vector3(0, -0.60, 0),
        autoRotate: false
      },
      sensor: {
        pos: new THREE.Vector3(-0.55, -0.15, 2.20),
        target: new THREE.Vector3(0, -0.52, 0),
        autoRotate: false
      },
      matte: {
        pos: new THREE.Vector3(0.42, 0.40, 1.95),
        target: new THREE.Vector3(0, 0.18, 0),
        autoRotate: true
      }
    };

    const cfg = presets[preset];
    if (!cfg) {
      this.resetView();
      return;
    }

    this.controls.autoRotate = cfg.autoRotate;
    if (typeof gsap !== 'undefined' && gsap.killTweensOf) {
      gsap.killTweensOf(this.camera.position);
      gsap.killTweensOf(this.controls.target);
    }

    if (typeof gsap !== 'undefined' && gsap.to) {
      gsap.to(this.camera.position, {
        x: cfg.pos.x,
        y: cfg.pos.y,
        z: cfg.pos.z,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: () => {
          this.camera.lookAt(this.controls.target);
        }
      });
      gsap.to(this.controls.target, {
        x: cfg.target.x,
        y: cfg.target.y,
        z: cfg.target.z,
        duration: 0.95,
        ease: 'power3.inOut'
      });
    } else {
      this.camera.position.copy(cfg.pos);
      this.controls.target.copy(cfg.target);
      this.controls.update();
    }
  }

  toggleAutoRotate() {
    if (!this.controls) return;
    this.controls.autoRotate = !this.controls.autoRotate;
    document.querySelectorAll('.btn-rotate-toggle').forEach(btn => {
      btn.classList.toggle('is-active', this.controls.autoRotate);
    });
  }

  /* ── Scroll Choreography ── */
  _setupScrollListener() {
    if (this.isSecondary) return;
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        const ratio = scrollY / maxScroll;
        this.scrollTarget = ratio * Math.PI * 1.5;
      }
    }, { passive: true });
  }

  /* ── Responsive Resize & Centering ── */
  _updateDesktopFraming(applyToCamera = false) {
    const targetX = 0;
    const isMobile = window.innerWidth <= 768;
    const isSmallPhone = window.innerWidth <= 480;

    if (this.lampGroup) {
      this.lampGroup.position.x = targetX;
    }

    const customZoom = (this.canvas && this.canvas.dataset.zoom) ? parseFloat(this.canvas.dataset.zoom) : NaN;
    const baseZ = (!isNaN(customZoom) && customZoom > 0) ? customZoom : 3.7;
    const targetY = this.isSecondary ? -0.10 : -0.06;
    const camY = this.isSecondary ? 0.36 : 0.22;
    const aspect = (this.camera && this.camera.aspect) ? this.camera.aspect : 1;
    let finalZ = isSmallPhone ? Math.max(baseZ, 4.35) : (isMobile ? Math.max(baseZ, 4.05) : baseZ);
    if (aspect < 1.0) {
      finalZ = Math.max(finalZ, Math.min(5.0, baseZ / Math.max(0.74, aspect)));
    }

    if (this.defaultTarget) {
      this.defaultTarget.set(targetX, targetY, 0);
    }
    if (this.defaultCamPos) {
      this.defaultCamPos.set(targetX, camY, finalZ);
    }
    if (this.controls) {
      this.controls.target.set(targetX, targetY, 0);
      this.controls.enableZoom = false;
      this.controls.update();
    }
    if (applyToCamera && this.camera) {
      this.camera.position.set(targetX, camY, finalZ);
      this.camera.lookAt(targetX, targetY, 0);
      if (this.controls) this.controls.update();
    }
  }

  /* ── Cursor Parallax Drift (Squared-Media inspired) ── */
  _setupParallaxListener() {
    const stage = this.isSecondary
      ? (this.canvas ? (this.canvas.parentElement || this.canvas) : null)
      : (document.getElementById('hero-stage-card') || this.canvas);
    if (!stage) return;

    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      this.mouse.x = Math.max(-1, Math.min(1, x));
      this.mouse.y = Math.max(-1, Math.min(1, y));
    }, { passive: true });

    stage.addEventListener('mouseleave', () => {
      this.mouse.x = 0;
      this.mouse.y = 0;
    }, { passive: true });
  }

  _setupResizeHandler() {
    window.addEventListener('resize', () => this.resize(), { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.resize(), 120);
    }, { passive: true });

    if (window.ResizeObserver && this.canvas) {
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(this.canvas.parentElement || this.canvas);
    }
  }

  resize() {
    if (!this.renderer || !this.camera || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.clientWidth || window.innerWidth;
    const h = rect.height || this.canvas.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    const prevZ = this.defaultCamPos ? this.defaultCamPos.z : 3.7;
    this._updateDesktopFraming(false);
    // Re-apply distance if responsive tier changed, preserving current orbit orientation
    if (this.defaultCamPos && Math.abs(this.defaultCamPos.z - prevZ) > 0.01) {
      const dir = this.camera.position.clone().sub(this.defaultTarget).normalize();
      const targetDist = this.defaultCamPos.distanceTo(this.defaultTarget);
      this.camera.position.copy(this.defaultTarget).addScaledVector(dir, targetDist);
    }
  }

  /* ─────────────────────────────────────────────
     ANIMATION LOOP
     ───────────────────────────────────────────── */
  animate() {
    this.animFrameId = requestAnimationFrame(this.animate.bind(this));
    if (this.isSecondary && !this.isVisible) return;

    // Cursor-driven subtle parallax tilt on lamp (keeps OrbitControls camera orbit smooth)
    this.parallax.x += (this.mouse.x * 0.05 - this.parallax.x) * 0.05;
    this.parallax.y += (this.mouse.y * 0.03 - this.parallax.y) * 0.05;
    if (this.lampGroup) {
      this.lampGroup.rotation.z = -this.parallax.x;
      this.lampGroup.rotation.x = this.parallax.y;
    }

    if (this.controls) {
      this.controls.update();
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

/* ─────────────────────────────────────────────
   SEALED GLOBAL BOOTSTRAP (ZERO SCENE/MESH EXPOSURE)
   ───────────────────────────────────────────── */
  let heroScene = null;
  let craftScene = null;

  const safeFacade = Object.freeze({
    toggleLamp(forceState) {
      if (heroScene) heroScene.toggleLampLight(forceState);
    },
    setColor(colorKey) {
      if (heroScene) heroScene.setLampColor(colorKey);
    },
    cycleColor() {
      if (heroScene) heroScene.cycleNextColor();
    },
    setBrightness(level) {
      if (heroScene) heroScene.setBrightness(level);
    },
    cycleBrightness() {
      if (heroScene) heroScene.cycleBrightness();
    },
    explode() {
      if (heroScene) heroScene.explodeShade();
    },
    collapse() {
      if (heroScene) heroScene.collapseShade();
    },
    toggleExplode() {
      if (heroScene) heroScene.toggleExplode();
    },
    toggleAutoRotate() {
      if (heroScene) heroScene.toggleAutoRotate();
    },
    resetView() {
      if (heroScene) heroScene.resetView();
    },
    focusView(preset) {
      if (heroScene) heroScene.focusView(preset);
    },
    setBackdrop(theme) {
      if (heroScene) heroScene.setBackdropColor(theme);
    },
    loadModel(modelId) {
      if (heroScene && typeof modelId === 'string') heroScene.loadLampModel(modelId);
    },
    getState() {
      if (!heroScene) {
        return Object.freeze({
          ready: false,
          isLampOn: true,
          currentColorKey: 'amber',
          brightness: 1.0,
          isExploded: false,
          colorName: 'Sunset Amber',
          colorCss: '#FF6B1A'
        });
      }
      const c = heroScene.lampColors[heroScene.currentColorKey] || heroScene.lampColors.amber;
      return Object.freeze({
        ready: true,
        isLampOn: Boolean(heroScene.isLampOn),
        currentColorKey: String(heroScene.currentColorKey),
        brightness: Number(heroScene.brightness),
        isExploded: Boolean(heroScene.isExploded),
        colorName: String(c.name),
        colorCss: String(c.css)
      });
    }
  });

  if (typeof global !== 'undefined') {
    try {
      Object.defineProperty(global, 'MhasmicAtelier', {
        value: safeFacade,
        writable: false,
        configurable: false,
        enumerable: true
      });
    } catch (e) {
      global.MhasmicAtelier = safeFacade;
    }

    // Safe action-only global aliases (no scene, mesh, or Three.js references returned)
    global.mhasmicToggleLamp = (isOn) => { if (heroScene) heroScene.toggleLampLight(isOn); };
    global.mhasmicExplode = () => { if (heroScene) heroScene.explodeShade(); };
    global.mhasmicCollapse = () => { if (heroScene) heroScene.collapseShade(); };
    global.mhasmicToggleExplode = () => { if (heroScene) heroScene.toggleExplode(); };
    global.mhasmicResetView = () => { if (heroScene) heroScene.resetView(); };
    global.mhasmicSetColor = (colorKey) => { if (heroScene) heroScene.setLampColor(colorKey); };
    global.mhasmicCycleColor = () => { if (heroScene) heroScene.cycleNextColor(); };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const heroCanvas = document.getElementById('hero-canvas');
    if (heroCanvas) {
      heroScene = new MhasmicScene('hero-canvas');
      heroScene.init();
    }

    const craftCanvas = document.getElementById('craft-lamp-canvas');
    if (craftCanvas) {
      craftScene = new MhasmicScene('craft-lamp-canvas', { secondary: true });
      craftScene.init();

      window.addEventListener('mhasmic:lampToggled', (e) => {
        if (craftScene && e.detail) {
          if (e.detail.color) craftScene.currentColorKey = e.detail.color;
          craftScene.toggleLampLight(e.detail.isOn);
        }
      });
      window.addEventListener('mhasmic:colorChanged', (e) => {
        if (craftScene && e.detail) {
          craftScene.setLampColor(e.detail.color);
        }
      });
      window.addEventListener('mhasmic:brightnessChanged', (e) => {
        if (craftScene && e.detail) {
          craftScene.setBrightness(e.detail.brightness);
        }
      });
    }
  });

})(typeof window !== 'undefined' ? window : this, typeof THREE !== 'undefined' ? THREE : undefined);
