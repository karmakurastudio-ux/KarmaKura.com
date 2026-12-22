// Secrets are not declared in wrangler.toml, so they are not in the generated types
// (worker-configuration.d.ts, produced by `wrangler types`). Declare them here.
interface Env {
  /** Signs session cookies and keys OTP hashes. Required. */
  SESSION_SECRET: string;
  ADMIN_EMAIL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  RESEND_API_KEY?: string;
  POLY_PIZZA_API_KEY?: string;
  /** Dev only: log OTP codes when no e-mail provider key is configured. */
  DEV_LOG_OTP?: string;
}
