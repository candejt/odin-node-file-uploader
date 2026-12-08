const prisma = require("./db");

async function main() {
  const count = await prisma.user.count();
  console.log("Connection successful. User count:", count);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
