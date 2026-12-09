import { createHash, randomBytes } from "node:crypto";

const TOKEN_BYTES = 32;
export const RESET_TOKEN_TTL_MINUTES = 30;

export interface ResetToken {
  token: string;
  tokenHash: string;
}

// Only the SHA-256 is stored, so a leaked table cannot be turned into working links.
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createResetToken(): ResetToken {
  const token = randomBytes(TOKEN_BYTES).toString("base64url");
  return { token, tokenHash: hashResetToken(token) };
}
