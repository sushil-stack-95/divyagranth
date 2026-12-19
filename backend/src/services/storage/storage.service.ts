import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { env } from '../../config/env';
import { BadRequestError, UnauthorizedError } from '../../utils/errors';

export type UploadPurpose = 'pdf' | 'thumbnail' | 'audio';

const ALLOWED_FILES: Record<UploadPurpose, { mimes: string[]; exts: string[]; maxBytes: number }> = {
  pdf: {
    mimes: ['application/pdf'],
    exts: ['.pdf'],
    maxBytes: 50 * 1024 * 1024, // 50 MB
  },
  thumbnail: {
    mimes: ['image/jpeg', 'image/png', 'image/webp'],
    exts: ['.jpg', '.jpeg', '.png', '.webp'],
    maxBytes: 5 * 1024 * 1024, // 5 MB
  },
  audio: {
    mimes: ['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/wav'],
    exts: ['.mp3', '.m4a', '.aac', '.wav'],
    maxBytes: 30 * 1024 * 1024, // 30 MB
  },
};

export function validateUploadFile(
  purpose: UploadPurpose,
  originalName: string,
  mimeType: string,
  sizeBytes: number,
): string {
  const rules = ALLOWED_FILES[purpose];
  const ext = path.extname(originalName).toLowerCase();

  if (!rules.exts.includes(ext)) {
    throw new BadRequestError(`Invalid file extension '${ext}' for ${purpose}`);
  }
  if (!rules.mimes.includes(mimeType)) {
    throw new BadRequestError(`Invalid MIME type '${mimeType}' for ${purpose}`);
  }
  if (sizeBytes <= 0 || sizeBytes > rules.maxBytes) {
    throw new BadRequestError(`File size must be between 1 byte and ${rules.maxBytes} bytes`);
  }

  return ext;
}

export async function saveFile(
  purpose: UploadPurpose,
  originalName: string,
  mimeType: string,
  buffer: Buffer,
): Promise<{ storageKey: string; sizeBytes: number; mimeType: string }> {
  const ext = validateUploadFile(purpose, originalName, mimeType, buffer.length);
  const storageKey = `${purpose}/${crypto.randomUUID()}${ext}`;

  if (env.STORAGE_PROVIDER === 'local') {
    const fullPath = path.resolve(env.LOCAL_STORAGE_DIR, storageKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return { storageKey, sizeBytes: buffer.length, mimeType };
  }

  // R2 / GCS adapter hook: in production, upload via @aws-sdk/client-s3 or @google-cloud/storage
  throw new BadRequestError(`Storage provider '${env.STORAGE_PROVIDER}' requires cloud credentials`);
}

export async function deleteFile(storageKey: string): Promise<void> {
  if (env.STORAGE_PROVIDER === 'local') {
    const fullPath = path.resolve(env.LOCAL_STORAGE_DIR, storageKey);
    await fs.rm(fullPath, { force: true });
  }
}

export function createSignedViewToken(storageKey: string, ttlSeconds = env.SIGNED_URL_TTL_SECONDS): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ key: storageKey, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', env.SIGNED_URL_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySignedViewToken(token: string): string {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new UnauthorizedError('Invalid signed URL token');
  }

  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', env.SIGNED_URL_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new UnauthorizedError('Invalid signed URL signature');
  }

  const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
    key: string;
    exp: number;
  };

  if (Math.floor(Date.now() / 1000) > decoded.exp) {
    throw new UnauthorizedError('Signed URL has expired');
  }

  return decoded.key;
}

export async function readLocalFile(storageKey: string): Promise<{ fullPath: string }> {
  const baseDir = path.resolve(env.LOCAL_STORAGE_DIR);
  const fullPath = path.resolve(baseDir, storageKey);
  if (!fullPath.startsWith(baseDir)) {
    throw new UnauthorizedError('Invalid storage key path');
  }
  await fs.access(fullPath);
  return { fullPath };
}
