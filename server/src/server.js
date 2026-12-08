import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed/seedData.js';

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/creative_portfolio';

async function startServer() {
  try {
    await connectDB(MONGO_URI);
    await seedIfEmpty();

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
