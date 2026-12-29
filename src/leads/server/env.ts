const read = (k: string) => {
  const v = process.env[k]?.trim();
  return v ? v : undefined;
};

export const leadEnv = () => ({
  mongoUri: read("MONGODB_URI"),
  mongoDb: read("MONGODB_DB") ?? "innovgeist",
  turnstileSecret: read("TURNSTILE_SECRET_KEY"),
  resendKey: read("RESEND_API_KEY"),
  fromEmail: read("LEAD_FROM_EMAIL"),
  alertEmail: read("LEAD_ALERT_EMAIL") ?? "hello@innovgeist.com",
  webhookUrl: read("N8N_LEAD_WEBHOOK_URL"),
  webhookSecret: read("N8N_WEBHOOK_SECRET"),
  ipSalt: read("IP_HASH_SALT"),
  production: process.env.NODE_ENV === "production",
});
