// Bootstraps a single store + loyalty program + owner login so there's
// something to point the app at on a fresh database. For local dev this
// runs fine with no setup — for a real deployment, set SEED_STORE_NAME,
// SEED_STORE_ADDRESS and SEED_OWNER_PIN as environment variables before
// running this (so real values never need to be committed to the repo).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const STORE_ID = "00000000-0000-0000-0000-000000000001";
const PROGRAM_ID = "00000000-0000-0000-0000-000000000002";
const OWNER_ID = "00000000-0000-0000-0000-000000000003";

const STORE_NAME = process.env.SEED_STORE_NAME ?? "My Coffee Shop";
const STORE_ADDRESS = process.env.SEED_STORE_ADDRESS ?? "Set a real address in prisma/seed.ts";
const OWNER_PIN = process.env.SEED_OWNER_PIN ?? "1234";

if (!process.env.SEED_OWNER_PIN) {
  console.warn(
    "\n⚠️  SEED_OWNER_PIN not set — using the default PIN 1234. " +
      "Fine for local dev, but set a real SEED_OWNER_PIN before seeding a " +
      "production database, or anyone can guess their way into the owner dashboard.\n",
  );
}

async function main() {
  const store = await prisma.store.upsert({
    where: { id: STORE_ID },
    update: {},
    create: {
      id: STORE_ID,
      name: STORE_NAME,
      address: STORE_ADDRESS,
    },
  });

  await prisma.loyaltyProgram.upsert({
    where: { id: PROGRAM_ID },
    update: {},
    create: {
      id: PROGRAM_ID,
      storeId: store.id,
      stampsRequired: 9,
      rewardDescription: "Free coffee",
      active: true,
    },
  });

  const pinHash = await bcrypt.hash(OWNER_PIN, 10);
  await prisma.staff.upsert({
    where: { id: OWNER_ID },
    update: {},
    create: {
      id: OWNER_ID,
      storeId: store.id,
      name: "Owner",
      role: "OWNER",
      pinHash,
    },
  });

  console.log("Seed complete.");
  console.log("  Store ID:", store.id);
  console.log(`  Owner login: storeId=${store.id}, PIN=${OWNER_PIN} (change this!)`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
