import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';
import { createApp } from './app';

const prisma = new PrismaClient();
const app = createApp(prisma);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`FuelEU Backend running on http://localhost:${PORT}`);
});
