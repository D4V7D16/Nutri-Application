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

// Every table that stores user data references users with `on delete cascade`, so this removes all of it.
export async function deleteUser(connection: Queryable, userId: number): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>("delete from users where id = ?", [userId]);
  return result.affectedRows > 0;
}
