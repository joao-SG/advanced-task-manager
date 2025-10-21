import app from './app';
import { config, connectDatabase } from './config';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`🚀 Server is running on port ${config.port}`);
      console.log(`📍 API Base: http://localhost:${config.port}/api`);
      console.log(`🔐 Auth: http://localhost:${config.port}/api/auth`);
      console.log(`📝 Tasks: http://localhost:${config.port}/api/tasks`);
      console.log(`👥 Developers: http://localhost:${config.port}/api/developers`);
      console.log(`🏠 Home: http://localhost:${config.port}/`);
      console.log(`⏰ Started at: ${new Date().toLocaleString()}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

