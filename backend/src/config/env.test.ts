import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toPoolOptions } from "../shared/db/connectionOptions.ts";
import { loadEnv, toSmtpConfig } from "./env.ts";

const REQUIRED = { DATABASE_URL: "mysql://u:p@localhost/nutri_app", JWT_SECRET: "x".repeat(32) };
const SMTP = { SMTP_HOST: "smtp.example.com", SMTP_USER: "mailer", SMTP_PASS: "secret", MAIL_FROM: "NutriVida <no-reply@example.com>" };

describe("environment", () => {
  it("applies defaults to missing and blank entries", () => {
    const env = loadEnv({ ...REQUIRED, PORT: "", NODE_ENV: " " });
    assert.equal(env.PORT, 3000);
    assert.equal(env.NODE_ENV, "development");
    assert.equal(env.APP_TIMEZONE, "America/Bogota");
  });

  it("rejects a short secret, a missing database and an unknown time zone", () => {
    assert.throws(() => loadEnv({ ...REQUIRED, JWT_SECRET: "short" }), /JWT_SECRET/);
    assert.throws(() => loadEnv({ JWT_SECRET: REQUIRED.JWT_SECRET }), /DATABASE_URL/);
    assert.throws(() => loadEnv({ ...REQUIRED, APP_TIMEZONE: "Mars/Olympus" }), /APP_TIMEZONE/);
  });

  it("reads TRUST_PROXY as a hop count or a boolean and leaves it unset by default", () => {
    assert.equal(loadEnv(REQUIRED).TRUST_PROXY, undefined);
    assert.equal(loadEnv({ ...REQUIRED, TRUST_PROXY: "1" }).TRUST_PROXY, 1);
    assert.equal(loadEnv({ ...REQUIRED, TRUST_PROXY: " TRUE " }).TRUST_PROXY, true);
    assert.equal(loadEnv({ ...REQUIRED, TRUST_PROXY: "false" }).TRUST_PROXY, false);
    for (const invalid of ["-1", "1.5", "yes", "loopback"]) {
      assert.throws(() => loadEnv({ ...REQUIRED, TRUST_PROXY: invalid }), /TRUST_PROXY/, invalid);
    }
  });

  it("defaults APP_URL outside production, requires it in production and keeps only its origin", () => {
    assert.equal(loadEnv(REQUIRED).APP_URL, "http://localhost:5173");
    assert.throws(() => loadEnv({ ...REQUIRED, NODE_ENV: "production" }), /APP_URL is required in production/);
    assert.equal(loadEnv({ ...REQUIRED, NODE_ENV: "production", APP_URL: "https://nutri.example/app/" }).APP_URL, "https://nutri.example");
    assert.equal(loadEnv({ ...REQUIRED, APP_URL: "https://nutri.example/" }).APP_URL, "https://nutri.example");
    for (const invalid of ["not a url", "javascript:alert(1)", "ftp://nutri.example"]) {
      assert.throws(() => loadEnv({ ...REQUIRED, APP_URL: invalid }), /APP_URL/, invalid);
    }
  });

  it("configures SMTP only when host, user, password and sender are all present", () => {
    assert.equal(toSmtpConfig(loadEnv(REQUIRED)), null);
    assert.deepEqual(toSmtpConfig(loadEnv({ ...REQUIRED, ...SMTP })), {
      host: "smtp.example.com",
      port: 587,
      secure: false,
      user: "mailer",
      pass: "secret",
      from: "NutriVida <no-reply@example.com>",
    });
    const tls = toSmtpConfig(loadEnv({ ...REQUIRED, ...SMTP, SMTP_PORT: "465", SMTP_SECURE: "true" }));
    assert.deepEqual([tls?.port, tls?.secure], [465, true]);
    for (const missing of Object.keys(SMTP)) {
      const partial = Object.fromEntries(Object.entries(SMTP).filter(([key]) => key !== missing));
      assert.throws(() => loadEnv({ ...REQUIRED, ...partial }), /SMTP is partially configured/, missing);
    }
    assert.throws(() => loadEnv({ ...REQUIRED, ...SMTP, SMTP_SECURE: "maybe" }), /SMTP_SECURE/);
  });
});

describe("connection options", () => {
  it("decodes credentials and reads host, port and database", () => {
    const options = toPoolOptions("mysql://avn%40admin:p%2Fw@db.example:12345/nutri_app");
    assert.equal(options.user, "avn@admin");
    assert.equal(options.password, "p/w");
    assert.equal(options.host, "db.example");
    assert.equal(options.port, 12345);
    assert.equal(options.database, "nutri_app");
    assert.equal(options.ssl, undefined);
  });

  it("follows the MySQL ssl-mode semantics", () => {
    const ssl = (mode: string) => toPoolOptions(`mysql://u:p@h/d?ssl-mode=${mode}`).ssl;
    assert.equal(ssl("DISABLED"), undefined);
    assert.deepEqual(ssl("required"), { ca: undefined, rejectUnauthorized: false });
    assert.deepEqual(ssl("VERIFY_CA"), { ca: undefined, rejectUnauthorized: true });
    assert.deepEqual(ssl("VERIFY_IDENTITY"), { ca: undefined, rejectUnauthorized: true, verifyIdentity: true });
    assert.throws(() => ssl("PREFERRED"), /Unsupported ssl-mode/);
  });

  it("rejects other protocols and a missing database without leaking the URL", () => {
    assert.throws(() => toPoolOptions("postgres://u:secret@h/d"), (error: Error) => !error.message.includes("secret"));
    assert.throws(() => toPoolOptions("mysql://u:secret@h/"), (error: Error) => !error.message.includes("secret"));
    assert.throws(() => toPoolOptions("not a url"), /DATABASE_URL/);
  });
});
