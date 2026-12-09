import type { Mailer } from "./mailer.ts";

// Stands in when SMTP is not configured; the content (it may carry a secret link) is only printed outside production.
export function createConsoleMailer({ showContent }: { showContent: boolean }): Mailer {
  return {
    async send({ to, subject, text }) {
      if (showContent) {
        console.log(`[mail] To: ${to}\nSubject: ${subject}\n\n${text}`);
        return;
      }
      console.warn("SMTP is not configured; an email was not sent.");
    },
  };
}
