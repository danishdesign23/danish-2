import { AdminAuthRecord } from '../types';

const ADMIN_AUTH_KEY = 'dp_admin_auth_v1';
const PBKDF2_ITERATIONS = 100000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

// In-memory brute-force throttle state
let failedAttempts = 0;
let lockoutUntil = 0;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateSaltHex(): string {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return bytesToHex(salt);
}

async function derivePasswordHash(
  password: string,
  saltHex: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(saltHex);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

function readAuthRecord(): AdminAuthRecord | null {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
    if (
      typeof parsed.username !== 'string' ||
      typeof parsed.saltHex !== 'string' ||
      typeof parsed.hashHex !== 'string' ||
      typeof parsed.iterations !== 'number'
    ) {
      return null;
    }
    return parsed as AdminAuthRecord;
  } catch {
    return null;
  }
}

export function isWebCryptoAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.crypto?.subtle && window.crypto?.getRandomValues);
}

export function hasAdminAccount(): boolean {
  return readAuthRecord() !== null;
}

export function getAdminUsername(): string | null {
  return readAuthRecord()?.username ?? null;
}

export function getLockoutRemainingSeconds(): number {
  const remaining = lockoutUntil - Date.now();
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
}

export async function setupAdminAccount(
  username: string,
  password: string
): Promise<{ success: boolean; message: string; username?: string }> {
  if (!isWebCryptoAvailable()) {
    return {
      success: false,
      message: 'Browser tidak mendukung enkripsi aman (Web Crypto API).',
    };
  }

  // First-run only lock: refuse overwrite if an admin account is already configured
  if (hasAdminAccount()) {
    return {
      success: false,
      message: 'Akun admin sudah terdaftar. Silakan login menggunakan akun yang ada.',
    };
  }

  const trimmedUser = username.trim();
  if (trimmedUser.length < 3) {
    return {
      success: false,
      message: 'Username minimal 3 karakter.',
    };
  }
  if (password.length < 6) {
    return {
      success: false,
      message: 'Password minimal 6 karakter.',
    };
  }

  const saltHex = generateSaltHex();
  const hashHex = await derivePasswordHash(password, saltHex, PBKDF2_ITERATIONS);
  const now = new Date().toISOString();

  const record: AdminAuthRecord = {
    username: trimmedUser,
    saltHex,
    hashHex,
    iterations: PBKDF2_ITERATIONS,
    createdAt: now,
    updatedAt: now,
  };

  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(record));
  failedAttempts = 0;
  lockoutUntil = 0;

  return {
    success: true,
    message: 'Akun admin berhasil dibuat.',
    username: trimmedUser,
  };
}

export async function verifyAdminLogin(
  username: string,
  password: string
): Promise<{ success: boolean; message: string; username?: string; lockoutSeconds?: number }> {
  const remaining = getLockoutRemainingSeconds();
  if (remaining > 0) {
    return {
      success: false,
      message: `Terlalu banyak percobaan gagal. Coba lagi dalam ${remaining} detik.`,
      lockoutSeconds: remaining,
    };
  }

  if (!isWebCryptoAvailable()) {
    return {
      success: false,
      message: 'Browser tidak mendukung enkripsi aman (Web Crypto API).',
    };
  }

  const record = readAuthRecord();
  if (!record) {
    return {
      success: false,
      message: 'Akun admin belum diatur. Silakan buat akun admin terlebih dahulu.',
    };
  }

  const candidateHash = await derivePasswordHash(password, record.saltHex, record.iterations);
  const usernameMatches = constantTimeEqual(
    username.trim().toLowerCase(),
    record.username.trim().toLowerCase()
  );
  const passwordMatches = constantTimeEqual(candidateHash, record.hashHex);

  if (!usernameMatches || !passwordMatches) {
    failedAttempts += 1;
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      lockoutUntil = Date.now() + LOCKOUT_MS;
      failedAttempts = 0;
      return {
        success: false,
        message: 'Terlalu banyak percobaan gagal. Akses dikunci sementara 30 detik.',
        lockoutSeconds: Math.ceil(LOCKOUT_MS / 1000),
      };
    }
    const attemptsLeft = MAX_FAILED_ATTEMPTS - failedAttempts;
    return {
      success: false,
      message: `Username atau password salah. Sisa percobaan: ${attemptsLeft}.`,
    };
  }

  failedAttempts = 0;
  lockoutUntil = 0;

  return {
    success: true,
    message: 'Login berhasil.',
    username: record.username,
  };
}

export async function changeAdminCredentials(
  currentPassword: string,
  newUsername: string,
  newPassword: string
): Promise<{ success: boolean; message: string; username?: string }> {
  if (!isWebCryptoAvailable()) {
    return {
      success: false,
      message: 'Browser tidak mendukung enkripsi aman (Web Crypto API).',
    };
  }

  const record = readAuthRecord();
  if (!record) {
    return {
      success: false,
      message: 'Akun admin belum terdaftar.',
    };
  }

  const currentHash = await derivePasswordHash(currentPassword, record.saltHex, record.iterations);
  if (!constantTimeEqual(currentHash, record.hashHex)) {
    return {
      success: false,
      message: 'Password saat ini tidak sesuai.',
    };
  }

  const trimmedUser = newUsername.trim();
  if (trimmedUser.length < 3) {
    return {
      success: false,
      message: 'Username baru minimal 3 karakter.',
    };
  }
  if (newPassword.length < 6) {
    return {
      success: false,
      message: 'Password baru minimal 6 karakter.',
    };
  }

  const saltHex = generateSaltHex();
  const hashHex = await derivePasswordHash(newPassword, saltHex, PBKDF2_ITERATIONS);

  const updated: AdminAuthRecord = {
    username: trimmedUser,
    saltHex,
    hashHex,
    iterations: PBKDF2_ITERATIONS,
    createdAt: record.createdAt,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(updated));

  return {
    success: true,
    message: 'Kredensial admin berhasil diperbarui.',
    username: trimmedUser,
  };
}
