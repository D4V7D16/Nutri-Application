import type { Database, Queryable } from "../../shared/db/database.ts";
import { unauthorized } from "../../shared/http/errors.ts";
import type { Clock } from "../../shared/lib/dates.ts";
import { updateUserName } from "../auth/repository.ts";
import { assertBirthDateIsValid } from "./profile.ts";
import { findProfileView, upsertProfile } from "./repository.ts";
import type { ProfileInput, ProfileView } from "./types.ts";

async function requireProfileView(connection: Queryable, userId: number): Promise<ProfileView> {
  const profile = await findProfileView(connection, userId);
  if (!profile) throw unauthorized();
  return profile;
}

export function createProfileService(database: Database, today: Clock) {
  const get = (userId: number): Promise<ProfileView> => requireProfileView(database.connection, userId);

  const save = (userId: number, { name, birthDate, sex }: ProfileInput): Promise<ProfileView> => {
    assertBirthDateIsValid(birthDate, today());
    return database.transactionForUser(userId, async (connection) => {
      await updateUserName(connection, userId, name);
      await upsertProfile(connection, userId, { birthDate, sex });
      return requireProfileView(connection, userId);
    });
  };

  return { get, save };
}

export type ProfileService = ReturnType<typeof createProfileService>;
