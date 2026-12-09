import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deleteAccountSchema, forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "./schemas.ts";

const VALID = { name: " Ana ", email: "  Ana@Correo.COM ", password: "secreta#123", acceptTerms: true };

function firstMessage(input: unknown): string | undefined {
  return registerSchema.safeParse(input).error?.issues[0]?.message;
}

describe("register schema", () => {
  it("trims the name and normalizes the email", () => {
    assert.deepEqual(registerSchema.parse(VALID), { ...VALID, name: "Ana", email: "ana@correo.com" });
  });

  it("applies the password rules of the registration form", () => {
    assert.equal(firstMessage({ ...VALID, password: "secre#12" }), undefined);
    assert.equal(firstMessage({ ...VALID, password: "secr#12" }), "La contraseña debe tener mínimo 8 caracteres");
    assert.equal(firstMessage({ ...VALID, password: "secreta#" }), "La contraseña debe incluir al menos un número");
    assert.equal(firstMessage({ ...VALID, password: "secreta1" }), "La contraseña debe incluir al menos un carácter especial");
    assert.equal(firstMessage({ ...VALID, password: "secretaa 1" }), "La contraseña debe incluir al menos un carácter especial");
    assert.equal(firstMessage({ ...VALID, password: `#1${"a".repeat(127)}` }), "La contraseña admite máximo 128 caracteres");
  });

  it("requires accepting the terms", () => {
    for (const acceptTerms of [false, "true", undefined]) {
      assert.equal(
        firstMessage({ ...VALID, acceptTerms }),
        "Debes aceptar los términos y la autorización de tratamiento de datos personales",
      );
    }
  });

  it("rejects an invalid email or a blank name", () => {
    assert.equal(firstMessage({ ...VALID, email: "ana@" }), "Ingresa un correo electrónico válido");
    assert.equal(firstMessage({ ...VALID, name: "   " }), "Ingresa tu nombre");
  });

  it("reports every invalid field", () => {
    const fields = registerSchema.safeParse({}).error?.issues.map((issue) => issue.path.join("."));
    assert.deepEqual(fields, ["name", "email", "password", "acceptTerms"]);
  });
});

describe("login and delete schemas", () => {
  it("normalizes the email without checking its format and does not remember the session by default", () => {
    assert.deepEqual(loginSchema.parse({ email: " X@Y ", password: "a" }), { email: "x@y", password: "a", remember: false });
    assert.equal(loginSchema.parse({ email: "x@y", password: "a", remember: true }).remember, true);
  });

  it("require a password of at most 128 characters", () => {
    assert.equal(loginSchema.safeParse({ email: "a@b.co", password: "" }).success, false);
    assert.equal(deleteAccountSchema.safeParse({}).success, false);
    assert.equal(deleteAccountSchema.safeParse({ password: "a".repeat(129) }).success, false);
  });
});

describe("password recovery schemas", () => {
  it("requires a well-formed email to request a reset", () => {
    assert.deepEqual(forgotPasswordSchema.parse({ email: " Ana@Correo.COM " }), { email: "ana@correo.com" });
    assert.equal(forgotPasswordSchema.safeParse({ email: "ana@" }).success, false);
  });

  it("applies the registration password rules to the new password", () => {
    const message = (password: string) => resetPasswordSchema.safeParse({ token: "abc", password }).error?.issues[0]?.message;
    assert.equal(message("secre#12"), undefined);
    assert.equal(message("secr#12"), "La contraseña debe tener mínimo 8 caracteres");
    assert.equal(message("secretaa1"), "La contraseña debe incluir al menos un carácter especial");
    assert.equal(resetPasswordSchema.safeParse({ token: " ", password: "secret#12" }).success, false);
  });
});
