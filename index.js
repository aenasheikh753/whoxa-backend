const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
      : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
  }
});

const port = process.env.Port || 3000;

// Import routes
const indexRoutes = require("./src/routes/index.routes");
const { initSocket } = require("./src/service/common/socket.service");

// Import database
const db = require("./models");

// Import initial setup functions
const { createInitialEntries } = require("./src/helper/initial.entries");
const { initialFilter } = require("./src/helper/initial.filter");
const {
  scheduleStoryCleanup,
  dailyActiveUsersCount,
  deleteDatain24Hours,
} = require("./src/service/repository/Cron.service");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
      : ['http://localhost:5173', 'http://localhost:3000'];
    
    if (!origin) {
      return callback(null, true);
    }
    
    if (allowedOrigins.includes('*') || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));

// Test route
app.get('/api/test', (req, res) => {
  res.json({
    status: true,
    message: 'Server is working!',
    timestamp: new Date().toISOString()
  });
});

// Mount all API routes
app.use('/api', indexRoutes);

// Initialize Socket.io
initSocket(io);

// Database connection and server startup
db.sequelize
  .authenticate()
  .then(() => {
    console.log("✅ Database connection established successfully.");
    console.log(`📊 Database: ${process.env.DB_DATABASE || 'Not set'}`);
    console.log(`👤 Username: ${process.env.DB_USERNAME || 'Not set'}`);
    console.log(`🌐 Host: 127.0.0.1`);
    // Use alter: false to avoid "too many keys" error
    // This will only create missing tables, not modify existing ones
    return db.sequelize.sync({
      alter: false,
    });
  })
  .then(async () => {
    console.log("✅ Database models synchronized.");
    server.listen(port, () => {
      console.log(`🚀 Server listening on port ${port}!`);
      console.log(`📡 API available at: http://localhost:${port}/api`);
      createInitialEntries();
      initialFilter();
      scheduleStoryCleanup();
      deleteDatain24Hours();
      dailyActiveUsersCount();
    });
  })
  .catch((error) => {
    console.error("❌ Database connection error:");
    console.error("   Error message:", error.message);
    console.error("   Error code:", error.original?.code || error.code);
    console.error("   Error number:", error.original?.errno || error.errno);
    
    // Provide helpful error messages
    if (error.original) {
      const originalError = error.original;
      if (originalError.code === 'ECONNREFUSED') {
        console.error("\n💡 Solution: MySQL server is not running or not accessible.");
        console.error("   Please start MySQL server and try again.");
      } else if (originalError.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error("\n💡 Solution: Invalid database credentials.");
        console.error("   Please check your .env file:");
        console.error("   - DB_USERNAME");
        console.error("   - DB_PASSWORD");
        console.error("   - DB_DATABASE");
      } else if (originalError.code === 'ER_BAD_DB_ERROR') {
        console.error("\n💡 Solution: Database does not exist.");
        console.error(`   Please create database: ${process.env.DB_DATABASE || 'your_database_name'}`);
      } else if (originalError.code === 'ER_TOO_MANY_KEYS') {
        console.error("\n💡 Solution: Too many indexes/keys in a table (MySQL limit: 64 keys).");
        console.error("   This usually happens with 'alter: true' when tables have many associations.");
        console.error("   Try:");
        console.error("   1. Drop and recreate the problematic table manually");
        console.error("   2. Or use migrations instead of sync");
        console.error("   3. Or reduce the number of indexes/foreign keys");
      } else {
        console.error("\n💡 Please check:");
        console.error("   1. MySQL server is running");
        console.error("   2. Database credentials in .env file are correct");
        console.error("   3. Database exists");
      }
    }
    
    console.warn("\n⚠️  Starting server without database connection...");
    console.warn("   Note: Some features may not work without database connection.");
    server.listen(port || 3000, () => {
      console.log(`🚀 Server listening on port ${port || 3000} (without database)!`);
    });
  });
