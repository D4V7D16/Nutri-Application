import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { createConsoleMailer } from "./consoleMailer.ts";

const MESSAGE = { to: "ana@correo.com", subject: "Asunto", text: "https://app/restablecer-contrasena?token=secreto", html: "<p>secreto</p>" };

// Captures everything the mailer prints while it sends one message.
async function printedBy(showContent: boolean): Promise<string> {
  const log = mock.method(console, "log", () => {});
  const warn = mock.method(console, "warn", () => {});
  try {
    await createConsoleMailer({ showContent }).send(MESSAGE);
    return [...log.mock.calls, ...warn.mock.calls].flatMap((call) => call.arguments).join("\n");
  } finally {
    log.mock.restore();
    warn.mock.restore();
  }
}

describe("console mailer", () => {
  it("prints the message outside production so a reset link can be followed locally", async () => {
    assert.match(await printedBy(true), /token=secreto/);
  });

  it("only warns in production, never printing the content or the recipient", async () => {
    const printed = await printedBy(false);
    assert.match(printed, /SMTP is not configured/);
    assert.doesNotMatch(printed, /secreto|ana@correo\.com/);
  });
});
