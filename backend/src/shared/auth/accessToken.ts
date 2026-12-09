import { jwtVerify, SignJWT } from "jose";
import { parseId } from "../lib/ids.ts";

const ALGORITHM = "HS256";
const DEFAULT_LIFETIME = "8h";

export interface AccessTokenClaims {
  userId: number;
  issuedAtSeconds: number;
}

function toKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

// Token contract shared with the login endpoint (HU-02): the subject is users.id.
export function signAccessToken(userId: number, secret: string, lifetime: string = DEFAULT_LIFETIME): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(lifetime)
    .sign(toKey(secret));
}

// Any invalid, expired or wrongly signed token resolves to null so callers give one generic answer.
export async function verifyAccessToken(token: string, secret: string): Promise<AccessTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, toKey(secret), { algorithms: [ALGORITHM], requiredClaims: ["sub", "exp", "iat"] });
    const userId = parseId(payload.sub);
    return userId !== null && payload.iat !== undefined ? { userId, issuedAtSeconds: payload.iat } : null;
  } catch {
    return null;
  }
}
