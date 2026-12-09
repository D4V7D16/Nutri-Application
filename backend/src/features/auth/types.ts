export const TERMS_VERSION = "1.0";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthSession {
  token: string;
  user: PublicUser;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  termsVersion: string;
}

export interface UserCredentials {
  userId: number;
  passwordHash: string;
  user: PublicUser;
}
