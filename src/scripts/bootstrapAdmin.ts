import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { prisma } from "../database/prismaClient.js";

async function main() {
  const name = process.env.BOOTSTRAP_ADMIN_NAME;
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Bootstrap admin environment variables are required.");
  }

  const passwordHash = await hash(password);

  await prisma.manager.upsert({
    where: { email },
    update: { role: "ADMIN" },
    create: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Bootstrap administrator is ready.");
}

main()
  .catch((error: unknown) => {
    console.error("Could not bootstrap administrator:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });