const cors = require('cors');
const express = require('express');
const path = require('node:path');
const apiRoutes = require('./routes/apiRoutes');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '16kb' }));
app.use('/api', apiRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(__dirname, '../../client/dist')));
}

app.use((_request, response) => {
  response.status(404).json({ message: 'المسار المطلوب غير موجود.' });
});

app.use((error, _request, response, _next) => {
  console.error('فشل طلب API:', error);
  response.status(500).json({ message: 'حدث خطأ. حاول مرة أخرى.' });
});

module.exports = app;
