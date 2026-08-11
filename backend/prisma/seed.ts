// Bootstraps a single store + loyalty program + owner login so there's
// something to point the app at on a fresh database. Edit the values below
// (name, address, PIN) before running against anything but your laptop.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const STORE_ID = "00000000-0000-0000-0000-000000000001";
const PROGRAM_ID = "00000000-0000-0000-0000-000000000002";
const OWNER_ID = "00000000-0000-0000-0000-000000000003";
const OWNER_PIN = "1234"; // CHANGE THIS before going live.

async function main() {
  const store = await prisma.store.upsert({
    where: { id: STORE_ID },
    update: {},
    create: {
      id: STORE_ID,
      name: "My Coffee Shop",
      address: "Set a real address in prisma/seed.ts",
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
