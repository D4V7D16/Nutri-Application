import type { RowDataPacket } from "mysql2/promise";
import type { Queryable } from "../../shared/db/database.ts";
import type { Profile, ProfileView, Sex } from "./types.ts";

interface ProfileRow extends RowDataPacket {
  birth_date: string;
  sex: Sex;
}

interface ProfileViewRow extends RowDataPacket {
  name: string;
  email: string;
  birth_date: string | null;
  sex: Sex | null;
}

export async function findProfile(connection: Queryable, userId: number): Promise<Profile | null> {
  const [rows] = await connection.execute<ProfileRow[]>("select birth_date, sex from profiles where user_id = ?", [userId]);
  const row = rows[0];
  return row ? { birthDate: row.birth_date, sex: row.sex } : null;
}

// Accounts created before HU-05 have no profiles row, so its fields come back as null.
export async function findProfileView(connection: Queryable, userId: number): Promise<ProfileView | null> {
  const [rows] = await connection.execute<ProfileViewRow[]>(
    "select u.name, u.email, p.birth_date, p.sex from users u left join profiles p on p.user_id = u.id where u.id = ?",
    [userId],
  );
  const row = rows[0];
  return row ? { name: row.name, email: row.email, birthDate: row.birth_date, sex: row.sex } : null;
}

export async function upsertProfile(connection: Queryable, userId: number, { birthDate, sex }: Profile): Promise<void> {
  await connection.execute(
    `insert into profiles (user_id, birth_date, sex) values (?, ?, ?)
     on duplicate key update birth_date = ?, sex = ?`,
    [userId, birthDate, sex, birthDate, sex],
  );
}
