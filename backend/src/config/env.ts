import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  qrTokenTtlSeconds: Number(process.env.QR_TOKEN_TTL_SECONDS ?? 60),
  customerTokenTtlHours: Number(process.env.CUSTOMER_TOKEN_TTL_HOURS ?? 24 * 30),
  staffTokenTtlHours: Number(process.env.STAFF_TOKEN_TTL_HOURS ?? 12),
  maxStampsPerCustomerPerDay: Number(process.env.MAX_STAMPS_PER_CUSTOMER_PER_DAY ?? 5),
};
