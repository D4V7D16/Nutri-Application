import { signAccessToken } from "../../shared/auth/accessToken.ts";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "../../shared/auth/password.ts";
import { isDuplicateEntry, type Database, type Queryable } from "../../shared/db/database.ts";
import { conflict, ERROR_CODE, invalidCredentials, invalidResetToken, unauthorized } from "../../shared/http/errors.ts";
import type { Mailer, MailMessage } from "../../shared/mail/mailer.ts";
import {
  consumeResetToken,
  deleteResetTokens,
  deleteUnusedResetTokens,
  deleteUser,
  findActiveUser,
  findCredentialsByEmail,
  findPasswordHash,
  findResetTokenOwner,
  insertResetToken,
  insertUser,
  updatePassword,
} from "./repository.ts";
import { passwordResetEmail } from "./resetEmail.ts";
import { createResetToken, hashResetToken, RESET_TOKEN_TTL_MINUTES } from "./resetToken.ts";
import type { LoginInput, RegisterInput, ResetPasswordInput } from "./schemas.ts";
import { TERMS_VERSION, type AuthSession, type NewUser, type PublicUser } from "./types.ts";

const SESSION_LIFETIME = { STANDARD: "8h", REMEMBERED: "7d" } as const;
const MS_PER_SECOND = 1000;

export interface AuthServiceOptions {
  jwtSecret: string;
  mailer: Mailer;
  appUrl: string;
}

async function insertUniqueUser(connection: Queryable, user: NewUser): Promise<number> {
  try {
    return await insertUser(connection, user);
  } catch (error) {
    if (isDuplicateEntry(error)) throw conflict(ERROR_CODE.EMAIL_TAKEN, "Ya existe una cuenta con ese correo");
    throw error;
  }
}

async function passwordMatches(connection: Queryable, userId: number, password: string): Promise<boolean> {
  const passwordHash = await findPasswordHash(connection, userId);
  return passwordHash !== null && verifyPassword(password, passwordHash);
}

// Not awaited, so the SMTP round trip cannot make a known email answer slower than an unknown one.
function sendInBackground(mailer: Mailer, message: MailMessage): void {
  mailer.send(message).catch((error: unknown) => {
    console.error("Password reset email could not be sent:", error instanceof Error ? error.message : error);
  });
}

function currentEpochSeconds(): number {
  return Math.floor(Date.now() / MS_PER_SECOND);
}

export function createAuthService(database: Database, { jwtSecret, mailer, appUrl }: AuthServiceOptions) {
  const issueSession = async (userId: number, user: PublicUser, remember = false): Promise<AuthSession> => ({
    token: await signAccessToken(userId, jwtSecret, remember ? SESSION_LIFETIME.REMEMBERED : SESSION_LIFETIME.STANDARD),
    user,
  });

  const register = async ({ name, email, password }: RegisterInput): Promise<AuthSession> => {
    const passwordHash = await hashPassword(password);
    const userId = await insertUniqueUser(database.connection, { name, email, passwordHash, termsVersion: TERMS_VERSION });
    return issueSession(userId, { id: String(userId), name, email });
  };

  const login = async ({ email, password, remember }: LoginInput): Promise<AuthSession> => {
    const credentials = await findCredentialsByEmail(database.connection, email);
    if (!credentials) {
      await verifyAgainstDummy(password);
      throw invalidCredentials();
    }
    if (!(await verifyPassword(password, credentials.passwordHash))) throw invalidCredentials();
    return issueSession(credentials.userId, credentials.user, remember);
  };

  const me = async (userId: number): Promise<PublicUser> => {
    const user = await findActiveUser(database.connection, userId);
    if (!user) throw unauthorized();
    return user;
  };

  // A wrong password answers INVALID_CREDENTIALS, not UNAUTHORIZED, so the client keeps the session after a typo.
  const deleteAccount = (userId: number, password: string): Promise<void> =>
    database.transactionForUser(userId, async (connection) => {
      if (!(await passwordMatches(connection, userId, password))) throw invalidCredentials();
      await deleteUser(connection, userId);
    });

  // Resolves the same way for unknown and inactive emails, so the answer never reveals whether an account exists.
  const requestPasswordReset = async (email: string): Promise<void> => {
    const { token, tokenHash } = createResetToken();
    const credentials = await findCredentialsByEmail(database.connection, email);
    if (!credentials) return;
    await database.transactionForUser(credentials.userId, async (connection) => {
      await deleteResetTokens(connection, credentials.userId);
      await insertResetToken(connection, credentials.userId, tokenHash, RESET_TOKEN_TTL_MINUTES);
    });
    sendInBackground(mailer, passwordResetEmail({ to: credentials.user.email, name: credentials.user.name, appUrl, token }));
  };

  // Stamping password_changed_at revokes every access token issued before it (see the auth middleware).
  const resetPassword = async ({ token, password }: ResetPasswordInput): Promise<void> => {
    const tokenHash = hashResetToken(token);
    const userId = await findResetTokenOwner(database.connection, tokenHash);
    if (userId === null) throw invalidResetToken();
    const passwordHash = await hashPassword(password);
    await database.transactionForUser(userId, async (connection) => {
      if (!(await consumeResetToken(connection, userId, tokenHash))) throw invalidResetToken();
      await updatePassword(connection, userId, passwordHash, currentEpochSeconds());
      await deleteUnusedResetTokens(connection, userId);
    });
  };

  return { register, login, me, deleteAccount, requestPasswordReset, resetPassword };
}

export type AuthService = ReturnType<typeof createAuthService>;
