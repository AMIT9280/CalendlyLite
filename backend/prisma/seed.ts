import prisma from '../src/utils/prisma';
import bcrypt from 'bcrypt';
import { parseDateOnly } from '../src/utils/dateTime';

async function main() {
  const password = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {
      name: 'Test User',
      password
    },
    create: {
      name: 'Test User',
      email: 'test@example.com',
      password
    }
  });

  await prisma.availability.deleteMany({
    where: {
      userId: user.id,
      date: {
        in: [parseDateOnly("2099-01-10"), parseDateOnly("2099-01-11")]
      }
    }
  });

  await prisma.availability.createMany({
    data: [
      {
        userId: user.id,
        date: parseDateOnly("2099-01-10"),
        startTime: "09:00",
        endTime: "12:00"
      },
      {
        userId: user.id,
        date: parseDateOnly("2099-01-11"),
        startTime: "13:00",
        endTime: "17:00"
      }
    ]
  });

  console.log('Seeded user:', user.email);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
