export const SEX = {
  FEMALE: "female",
  MALE: "male",
} as const;

export type Sex = (typeof SEX)[keyof typeof SEX];

export interface Profile {
  birthDate: string;
  sex: Sex;
}

export interface ProfileInput extends Profile {
  name: string;
}

export interface ProfileView {
  name: string;
  email: string;
  birthDate: string | null;
  sex: Sex | null;
}
