const dotenv = require("dotenv");
dotenv.config();
const { createApp } = require("whoxa_advanced_app_setup");


const { initSocket, disconnectSocketById, emitEvent } = require("./src/service/common/socket.service");
const db = require("./models");
const { User } = require("./models");
const user_service_functions = require("./src/service/repository/user.service")
const admin_service_functions = require("./src/service/repository/Admin.service")
const indexRoutes = require("./src/routes/index.routes");
const { generalResponse } = require("./src/helper/response.helper");
let port = process.env.Port;
const { createInitialEntries } = require("./src/helper/initial.entries");
const { initialFilter } = require("./src/helper/initial.filter");
const {
  scheduleStoryCleanup,
  dailyActiveUsersCount,
  deleteDatain24Hours,

} = require("./src/service/repository/Cron.service");
const { initial_onlineList } = require("./src/controller/chat_controller/initial_online_list.socket.controller");
const filterData = require("./src/helper/filter.helper");
const { getParticipantWithoutPagenation } = require("./src/service/repository/Participant.service");
async function startServer() {
  const { app, server, io } = await createApp({
    routes: { index_routes: indexRoutes },
    enableSocket: true,
    jwtSecret: process.env.screteKey,
    models: {
      User: User,
    },
    dependencies: {
      user_service_functions: user_service_functions,
      admin_service_functions: admin_service_functions,
      generalResponse: generalResponse,
      disconnectSocketById: disconnectSocketById,
      initial_onlineList: initial_onlineList,
      getParticipantWithoutPagenation: getParticipantWithoutPagenation,
      emitEvent:emitEvent,
      filterData: filterData
      // JWT_SECRETKEY: string;
    }
  })
  initSocket(io);
  
  // Try to connect to database, but don't block server startup
  db.sequelize
    .authenticate()
    .then(() => {
      console.log("Database connection established successfully.");
      return db.sequelize.sync({
        alter: true,
        // force: true
      });
    })
    .then(async () => {
      console.log("Database models synchronized.");
      server.listen(port, () => {
        console.log(`Server listening on port ${port}!`);
        createInitialEntries();
        initialFilter();
        scheduleStoryCleanup();
        deleteDatain24Hours()
        dailyActiveUsersCount();
      });
    })
    .catch((error) => {
      console.error("Database connection error:", error.message);
      console.warn("Starting server without database connection...");
      // Start server even if database fails (for development)
      server.listen(port || 3000, () => {
        console.log(`Server listening on port ${port || 3000} (without database)!`);
        console.log("Note: Some features may not work without database connection.");
      });
    });
  // server.listen(3000, () => console.log("Server running on 3000"));

}


startServer().catch((err) => {
  console.error("Failed to start server:", err);
});