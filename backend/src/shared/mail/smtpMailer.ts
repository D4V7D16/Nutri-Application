import { createTransport } from "nodemailer";
import type { Mailer } from "./mailer.ts";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

// One transporter for the whole process, as nodemailer recommends, so connections and auth are reused.
export function createSmtpMailer({ host, port, secure, user, pass, from }: SmtpConfig): Mailer {
  const transporter = createTransport({ host, port, secure, auth: { user, pass } }, { from });
  return {
    async send({ to, subject, text, html }) {
      await transporter.sendMail({ to, subject, text, html });
    },
  };
}
