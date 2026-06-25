// Centralized, validated access to environment variables.
// Throws early and loudly if something required is missing,
// instead of failing mysteriously deep inside a request handler.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Did you copy .env.local.example to .env.local and fill it in?`
    );
  }
  return value;
}

export const env = {
  get MONGODB_URI() {
    return required("MONGODB_URI");
  },
  get JWT_SECRET() {
    return required("JWT_SECRET");
  },
  get JWT_EXPIRES_IN() {
    return process.env.JWT_EXPIRES_IN || "7d";
  },
  get EMAIL_TOKEN_SECRET() {
    return required("EMAIL_TOKEN_SECRET");
  },
  get APP_URL() {
    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  },
  get SMTP_HOST() {
    return process.env.SMTP_HOST || "";
  },
  get SMTP_PORT() {
    return Number(process.env.SMTP_PORT || 587);
  },
  get SMTP_USER() {
    return process.env.SMTP_USER || "";
  },
  get SMTP_PASS() {
    return process.env.SMTP_PASS || "";
  },
  get SMTP_FROM() {
    return process.env.SMTP_FROM || "FIFA Predict <no-reply@example.com>";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};
