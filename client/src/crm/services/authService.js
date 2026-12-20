// Owner-only Authentication Service (Frontend Phase)
// Designed with async API boundaries so swapping to server-side JWT/HttpOnly cookies later
// requires updating only this service module.

const AUTH_CONFIG_KEY = 'sumit_crm_owner_auth_v1';
const SESSION_KEY = 'sumit_crm_session_v1';
const ATTEMPTS_KEY = 'sumit_crm_login_attempts_v1';

export const DEFAULT_OWNER_EMAIL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CRM_OWNER_EMAIL) ||
  'smithdhande@gmail.com';

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30 * 1000;

// Pure-JS SHA-256 fallback when window.crypto.subtle is unavailable (e.g. non-HTTPS LAN preview)
function fallbackSha256(str) {
  const bytes = new TextEncoder().encode(str);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);

  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

async function hashSecret(secret, salt) {
  const input = `${salt}::${secret}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return fallbackSha256(input);
}

function generateRandomHex(bytes = 16) {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(bytes);
    window.crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readAuthConfig() {
  try {
    const raw = localStorage.getItem(AUTH_CONFIG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readAttempts() {
  try {
    const raw = sessionStorage.getItem(ATTEMPTS_KEY);
    return raw ? JSON.parse(raw) : { count: 0, lockedUntil: 0 };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

function writeAttempts(state) {
  try {
    sessionStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export const authService = {
  isInitialized() {
    const cfg = readAuthConfig();
    return Boolean(cfg && cfg.ownerEmail && cfg.passwordHash && cfg.salt);
  },

  getRegisteredEmail() {
    const cfg = readAuthConfig();
    return cfg?.ownerEmail || DEFAULT_OWNER_EMAIL;
  },

  getLockoutRemainingMs() {
    const attempts = readAttempts();
    if (!attempts.lockedUntil) return 0;
    const remaining = attempts.lockedUntil - Date.now();
    if (remaining <= 0) {
      writeAttempts({ count: 0, lockedUntil: 0 });
      return 0;
    }
    return remaining;
  },

  async setupOwner({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const expectedEmail = DEFAULT_OWNER_EMAIL.toLowerCase();

    if (normalizedEmail !== expectedEmail) {
      throw new Error(`Access is restricted strictly to the portfolio owner (${DEFAULT_OWNER_EMAIL}).`);
    }
    if (!password || password.length < 8) {
      throw new Error('Passphrase must be at least 8 characters long.');
    }

    const salt = generateRandomHex(16);
    const passwordHash = await hashSecret(password, salt);
    const config = {
      ownerEmail: normalizedEmail,
      ownerName: 'Sumit Vijay Dhande',
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sessionHours: 24,
    };

    localStorage.setItem(AUTH_CONFIG_KEY, JSON.stringify(config));
    return this.createSession(config, false);
  },

  async login({ email, password, remember = false }) {
    const lockoutMs = this.getLockoutRemainingMs();
    if (lockoutMs > 0) {
      const secs = Math.ceil(lockoutMs / 1000);
      throw new Error(`Too many failed attempts. Wait ${secs}s before trying again.`);
    }

    const config = readAuthConfig();
    if (!config) {
      throw new Error('Owner credentials have not been initialized yet.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const candidateHash = await hashSecret(password, config.salt);

    if (normalizedEmail !== config.ownerEmail || candidateHash !== config.passwordHash) {
      const current = readAttempts();
      const nextCount = current.count + 1;
      if (nextCount >= MAX_ATTEMPTS) {
        writeAttempts({ count: nextCount, lockedUntil: Date.now() + LOCKOUT_MS });
        throw new Error('Too many failed attempts. Access locked for 30 seconds.');
      }
      writeAttempts({ count: nextCount, lockedUntil: 0 });
      throw new Error(`Invalid owner credentials (${MAX_ATTEMPTS - nextCount} attempts remaining).`);
    }

    writeAttempts({ count: 0, lockedUntil: 0 });
    return this.createSession(config, remember);
  },

  createSession(config, remember) {
    const hours = remember ? 24 * 7 : config.sessionHours || 24;
    const session = {
      token: generateRandomHex(24),
      ownerEmail: config.ownerEmail,
      ownerName: config.ownerName || 'Sumit Vijay Dhande',
      role: 'owner',
      remember,
      issuedAt: Date.now(),
      expiresAt: Date.now() + hours * 60 * 60 * 1000,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session?.token || !session?.expiresAt || Date.now() > session.expiresAt) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      const config = readAuthConfig();
      if (!config || session.ownerEmail !== config.ownerEmail) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },

  async updateCredentials({ currentPassword, newEmail, newPassword }) {
    const config = readAuthConfig();
    if (!config) throw new Error('Owner config not found.');

    const currentHash = await hashSecret(currentPassword, config.salt);
    if (currentHash !== config.passwordHash) {
      throw new Error('Current passphrase is incorrect.');
    }

    const updatedEmail = (newEmail || config.ownerEmail).trim().toLowerCase();
    if (!/\S+@\S+\.\S+/.test(updatedEmail)) {
      throw new Error('Please enter a valid owner email.');
    }

    let nextSalt = config.salt;
    let nextHash = config.passwordHash;
    if (newPassword) {
      if (newPassword.length < 8) {
        throw new Error('New passphrase must be at least 8 characters long.');
      }
      nextSalt = generateRandomHex(16);
      nextHash = await hashSecret(newPassword, nextSalt);
    }

    const updatedConfig = {
      ...config,
      ownerEmail: updatedEmail,
      salt: nextSalt,
      passwordHash: nextHash,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_CONFIG_KEY, JSON.stringify(updatedConfig));
    return this.createSession(updatedConfig, false);
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },
};
