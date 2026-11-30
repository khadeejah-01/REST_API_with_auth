require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const start = async () => {
  // Fail fast if required config is missing
  ['MONGO_URI', 'JWT_SECRET'].forEach((key) => {
    if (!process.env[key]) throw new Error(`Missing env variable: ${key}`);
  });

  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
