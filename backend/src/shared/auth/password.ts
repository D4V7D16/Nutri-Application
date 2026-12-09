import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const ALGORITHM = "scrypt";
const SEPARATOR = "$";
const SALT_BYTES = 16;
const KEY_BYTES = 64;
const SCRYPT_BYTES_PER_UNIT = 128;
const MAX_MEMORY = 64 * 1024 * 1024;
const MAX_PARALLELIZATION = 16;

interface ScryptParams {
  cost: number;
  blockSize: number;
  parallelization: number;
}

const DEFAULT_PARAMS: ScryptParams = { cost: 2 ** 14, blockSize: 8, parallelization: 1 };

interface StoredHash {
  params: ScryptParams;
  salt: Buffer;
  key: Buffer;
}

// NFC so the same password typed on different keyboards always derives the same key.
function deriveKey(password: string, salt: Buffer, keyLength: number, params: ScryptParams): Promise<Buffer> {
  const options = { N: params.cost, r: params.blockSize, p: params.parallelization, maxmem: MAX_MEMORY };
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFC"), salt, keyLength, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

function isPowerOfTwo(value: number): boolean {
  return Number.isInteger(value) && value > 1 && (value & (value - 1)) === 0;
}

function isPositiveInteger(value: number, max: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= max;
}

// Bounds the work a stored value can demand, so a tampered row cannot exhaust memory or CPU.
function isValidParams({ cost, blockSize, parallelization }: ScryptParams): boolean {
  return (
    isPowerOfTwo(cost) &&
    isPositiveInteger(blockSize, MAX_MEMORY) &&
    isPositiveInteger(parallelization, MAX_PARALLELIZATION) &&
    SCRYPT_BYTES_PER_UNIT * cost * blockSize <= MAX_MEMORY
  );
}

function encode({ params, salt, key }: StoredHash): string {
  return [ALGORITHM, params.cost, params.blockSize, params.parallelization, salt.toString("base64"), key.toString("base64")].join(SEPARATOR);
}

// Any malformed or foreign value resolves to null, so it can never match a password.
function decode(storedHash: string): StoredHash | null {
  const [algorithm, cost, blockSize, parallelization, salt, key, ...rest] = storedHash.split(SEPARATOR);
  if (algorithm !== ALGORITHM || rest.length > 0 || !salt || !key) return null;
  const params = { cost: Number(cost), blockSize: Number(blockSize), parallelization: Number(parallelization) };
  const decoded = { params, salt: Buffer.from(salt, "base64"), key: Buffer.from(key, "base64") };
  return isValidParams(params) && decoded.salt.length > 0 && decoded.key.length > 0 ? decoded : null;
}

// Parameters, salt and key travel in one string so the cost can be raised later without breaking old hashes.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, KEY_BYTES, DEFAULT_PARAMS);
  return encode({ params: DEFAULT_PARAMS, salt, key });
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const stored = decode(storedHash);
  if (!stored) return false;
  const key = await deriveKey(password, stored.salt, stored.key.length, stored.params);
  return timingSafeEqual(key, stored.key);
}

let dummyHash: Promise<string> | undefined;

// Spends the work of a real check so an unknown email answers in about the same time as a wrong password.
export async function verifyAgainstDummy(password: string): Promise<void> {
  dummyHash ??= hashPassword(randomBytes(SALT_BYTES).toString("base64"));
  await verifyPassword(password, await dummyHash);
}
