const dotenv = require("dotenv");
const app = require("./app");
const { testDbConnection } = require("./config/db");

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await testDbConnection();
    console.log("Database connection established");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MySQL. Check backend/.env values.");
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
