import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "./password.ts";

const PASSWORD = "secreta#123";

describe("password hashing", () => {
  it("stores parameters, salt and key in one string without the password", async () => {
    const stored = await hashPassword(PASSWORD);
    assert.match(stored, /^scrypt\$16384\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/);
    assert.doesNotMatch(stored, /secreta/);
  });

  it("salts every hash", async () => {
    assert.notEqual(await hashPassword(PASSWORD), await hashPassword(PASSWORD));
  });

  it("accepts only the original password", async () => {
    const stored = await hashPassword(PASSWORD);
    assert.equal(await verifyPassword(PASSWORD, stored), true);
    assert.equal(await verifyPassword("secreta#124", stored), false);
    assert.equal(await verifyPassword("", stored), false);
  });

  it("treats composed and decomposed accents as the same password", async () => {
    const stored = await hashPassword("contraseña#1");
    assert.equal(await verifyPassword("contraseña#1".normalize("NFD"), stored), true);
  });

  it("rejects malformed, foreign and excessively expensive stored values", async () => {
    const [, , , , salt, key] = (await hashPassword(PASSWORD)).split("$");
    const stored = [
      "",
      "plain-text",
      `bcrypt$16384$8$1$${salt}$${key}`,
      `scrypt$16384$8$1$${salt}`,
      `scrypt$1000$8$1$${salt}$${key}`,
      `scrypt$1048576$8$1$${salt}$${key}`,
      `scrypt$16384$8$64$${salt}$${key}`,
      `scrypt$16384$8$1$${salt}$${key}$extra`,
    ];
    for (const value of stored) {
      assert.equal(await verifyPassword(PASSWORD, value), false, value);
    }
  });

  it("runs a dummy check without throwing", async () => {
    await assert.doesNotReject(verifyAgainstDummy(PASSWORD));
  });
});
