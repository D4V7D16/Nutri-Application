import { signAccessToken } from "../../shared/auth/accessToken.ts";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "../../shared/auth/password.ts";
import { isDuplicateEntry, type Database, type Queryable } from "../../shared/db/database.ts";
import { conflict, ERROR_CODE, invalidCredentials, unauthorized } from "../../shared/http/errors.ts";
import { deleteUser, findActiveUser, findCredentialsByEmail, findPasswordHash, insertUser } from "./repository.ts";
import type { LoginInput, RegisterInput } from "./schemas.ts";
import { TERMS_VERSION, type AuthSession, type NewUser, type PublicUser } from "./types.ts";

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

export function createAuthService(database: Database, jwtSecret: string) {
  const issueSession = async (userId: number, user: PublicUser): Promise<AuthSession> => ({
    token: await signAccessToken(userId, jwtSecret),
    user,
  });

  const register = async ({ name, email, password }: RegisterInput): Promise<AuthSession> => {
    const passwordHash = await hashPassword(password);
    const userId = await insertUniqueUser(database.connection, { name, email, passwordHash, termsVersion: TERMS_VERSION });
    return issueSession(userId, { id: String(userId), name, email });
  };

  const login = async ({ email, password }: LoginInput): Promise<AuthSession> => {
    const credentials = await findCredentialsByEmail(database.connection, email);
    if (!credentials) {
      await verifyAgainstDummy(password);
      throw invalidCredentials();
    }
    if (!(await verifyPassword(password, credentials.passwordHash))) throw invalidCredentials();
    return issueSession(credentials.userId, credentials.user);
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

  return { register, login, me, deleteAccount };
}

export type AuthService = ReturnType<typeof createAuthService>;
