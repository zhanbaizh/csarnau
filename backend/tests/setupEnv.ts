// Runs before test files are imported so src/config/env.ts's required()
// checks don't blow up when tests import modules that pull in env.ts.
process.env.DATABASE_URL ??= "postgresql://coffee:coffee@localhost:5432/coffee_loyalty_test";
process.env.JWT_SECRET ??= "test-secret-do-not-use-in-production";
