import app from './server.js'; // Ensure you specify the '.js' extension for NodeNext resolution

const PORT: number = Number(process.env.PORT) || 3000;

// Initialize Server Execution Pipeline
const server = app.listen(PORT, () => {
  console.log(`🚀 System running across strict NodeNext infrastructure on http://localhost:${PORT}`);
});

// Capture System Interruption and Graceful Shutdown Signal Processes
const gracefulShutdown = (signal: string): void => {
  console.log(`\nReceived ${signal}. Shutting down tenant service cleanly...`);
  server.close(() => {
    console.log('HTTP execution context terminated safely.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));