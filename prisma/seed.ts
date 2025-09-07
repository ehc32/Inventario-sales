import { PrismaClient, UserRole, UserStatus } from "@prisma/client";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

dotenv.config();
const prisma = new PrismaClient();

async function main() {
  const appName = process.env.APPLICATION_NAME || "Inventory & Sales";
  const siteDescription = process.env.SITE_DESCRIPTION || "Inventory and POS for SMEs";
  const keywords = process.env.KEYWORDS || "inventory,pos,sales";
  const contactEmail = process.env.CONTACT_EMAIL || "contact@example.com";
  const contactPhone = process.env.CONTACT_PHONE || "+57 300 000 0000";

  const settings = await prisma.settings.upsert({
    where: { id: "default-settings-id" },
    update: {},
    create: {
      id: "default-settings-id",
      applicationName: appName,
      siteDescription,
      keywords,
      contactEmail,
      contactPhone,
    },
  });

  const username = process.env.DEFAULT_ADMIN_USERNAME || "admin";
  const email = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com";
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "Admin123!";

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: UserRole.ADMIN, status: UserStatus.ACTIVE },
    create: {
      username,
      email,
      fullname: "Default Admin",
      passwordHash,
      status: UserStatus.ACTIVE,
      role: UserRole.ADMIN,
    },
  });

  await prisma.categoria.upsert({
    where: { id: "default-cat-id" },
    update: {},
    create: { id: "default-cat-id", nombre: "General", descripcion: "Default category" },
  });

  await prisma.unidadMedida.upsert({
    where: { abreviatura: "UND" },
    update: {},
    create: { nombre: "Unidad", abreviatura: "UND" },
  });

  console.log("Seed completed:", { settings: settings.id, admin: admin.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
