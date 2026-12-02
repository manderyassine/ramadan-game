require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('إعداد MONGODB_URI ناقص. انسخ server/.env.example إلى server/.env واضبطه.');
  }
  if (!process.env.AUTH_TOKEN_SECRET || Buffer.byteLength(process.env.AUTH_TOKEN_SECRET) < 32) {
    throw new Error('إعداد AUTH_TOKEN_SECRET ناقص أو قصير جدًا. استخدم سرًا عشوائيًا بطول 32 بايت على الأقل.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, '0.0.0.0', () => {
    console.log(`خادم API يعمل على المنفذ ${port}`);
  });
}

startServer().catch((error) => {
  console.error('تعذّر تشغيل خادم API:', error.message);
  process.exitCode = 1;
});
