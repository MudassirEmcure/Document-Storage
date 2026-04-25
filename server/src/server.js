require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const { startExpiryScheduler } = require('./scheduler/expiryScheduler');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    await sequelize.sync({ alter: false });
    console.log('Models synced.');

    startExpiryScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API Docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
