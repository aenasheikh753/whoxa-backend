const dotEnv = require("dotenv")
const path = require("path");
const fs = require("fs");

// Load .env file
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotEnv.config({ path: envPath });
  console.log("✅ .env file loaded successfully");
} else {
  console.warn("⚠️  .env file not found at:", envPath);
  console.warn("   Please create .env file with database credentials:");
  console.warn("   DB_USERNAME=your_username");
  console.warn("   DB_PASSWORD=your_password");
  console.warn("   DB_DATABASE=your_database_name");
  console.warn("   Port=3000");
  console.warn("   CORS_ORIGIN=http://localhost:5173");
}

// Validate required environment variables
const requiredVars = ['DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.warn("⚠️  Missing required environment variables:");
  missingVars.forEach(varName => {
    console.warn(`   - ${varName}`);
  });
  console.warn("   Database connection may fail!");
}

module.exports = {
  "development": {
    host: "127.0.0.1",
    username: process.env.DB_USERNAME || "",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "",
    dialect: "mysql",
    "logging": false,
    "dialectOptions": {
      "charset": "utf8mb4"
    },
    "define": {
      "charset": "utf8mb4",
      "collate": "utf8mb4_unicode_ci"
    }
  },
  "production": {
    host: "127.0.0.1",
    username: process.env.DB_USERNAME || "",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "",
    dialect: "mysql",
    "logging": false,
    "dialectOptions": {
      "charset": "utf8mb4"
    },
    "define": {
      "charset": "utf8mb4",
      "collate": "utf8mb4_unicode_ci"
    }
  }
};