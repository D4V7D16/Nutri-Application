import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { NewUser, PublicUser, UserCredentials } from "./types.ts";

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
}

interface CredentialsRow extends UserRow {
  password_hash: string;
}

interface PasswordRow extends RowDataPacket {
  password_hash: string;
}

interface ResetTokenRow extends RowDataPacket {
  user_id: number;
}

function toPublicUser(row: UserRow): PublicUser {
  return { id: String(row.id), name: row.name, email: row.email };
}

// Inactive accounts are left out, so they fail login exactly like an unknown email.
export async function findCredentialsByEmail(connection: Queryable, email: string): Promise<UserCredentials | null> {
  const [rows] = await connection.execute<CredentialsRow[]>(
    "select id, name, email, password_hash from users where email = ? and is_active = true",
    [email],
  );
  const row = rows[0];
  return row ? { userId: row.id, passwordHash: row.password_hash, user: toPublicUser(row) } : null;
}

export async function findActiveUser(connection: Queryable, userId: number): Promise<PublicUser | null> {
  const [rows] = await connection.execute<UserRow[]>("select id, name, email from users where id = ? and is_active = true", [userId]);
  return rows[0] ? toPublicUser(rows[0]) : null;
}

export async function findPasswordHash(connection: Queryable, userId: number): Promise<string | null> {
  const [rows] = await connection.execute<PasswordRow[]>("select password_hash from users where id = ?", [userId]);
  return rows[0]?.password_hash ?? null;
}

export async function insertUser(connection: Queryable, user: NewUser): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    "insert into users (name, email, password_hash, terms_accepted_at, terms_version) values (?, ?, ?, current_timestamp, ?)",
    [user.name, user.email, user.passwordHash, user.termsVersion],
  );
  return result.insertId;
}

export async function updateUserName(connection: Queryable, userId: number, name: string): Promise<void> {
  await connection.execute("update users set name = ? where id = ?", [name, userId]);
}

// Stored with the API clock, the same one that stamps the `iat` of access tokens, which are compared against it.
export async function updatePassword(connection: Queryable, userId: number, passwordHash: string, changedAtSeconds: number): Promise<void> {
  await connection.execute("update users set password_hash = ?, password_changed_at = from_unixtime(?) where id = ?", [
    passwordHash,
    changedAtSeconds,
    userId,
  ]);
}

export async function deleteResetTokens(connection: Queryable, userId: number): Promise<void> {
  await connection.execute("delete from password_reset_tokens where user_id = ?", [userId]);
}

export async function insertResetToken(connection: Queryable, userId: number, tokenHash: string, ttlMinutes: number): Promise<void> {
  await connection.execute(
    "insert into password_reset_tokens (user_id, token_hash, expires_at) values (?, ?, date_add(current_timestamp, interval ? minute))",
    [userId, tokenHash, ttlMinutes],
  );
}

export async function findResetTokenOwner(connection: Queryable, tokenHash: string): Promise<number | null> {
  const [rows] = await connection.execute<ResetTokenRow[]>("select user_id from password_reset_tokens where token_hash = ?", [tokenHash]);
  return rows[0]?.user_id ?? null;
}

// One conditional update checks and spends the token under its row lock, so two concurrent resets cannot both succeed.
export async function consumeResetToken(connection: Queryable, userId: number, tokenHash: string): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>(
    "update password_reset_tokens set used_at = current_timestamp where token_hash = ? and user_id = ? and used_at is null and expires_at > current_timestamp",
    [tokenHash, userId],
  );
  return result.affectedRows === 1;
}

export async function deleteUnusedResetTokens(connection: Queryable, userId: number): Promise<void> {
  await connection.execute("delete from password_reset_tokens where user_id = ? and used_at is null", [userId]);
}

// Every table that stores user data references users with `on delete cascade`, so this removes all of it.
export async function deleteUser(connection: Queryable, userId: number): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>("delete from users where id = ?", [userId]);
  return result.affectedRows > 0;
}
