const path = require("path");

let db = null;

const connectDB = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }

  const { default: postgres } = await import(
    "@prisma/orm-postgres/runtime"
  );

  const contractJson = require(
    path.join(__dirname, "..", "prisma", "contract.json")
  );

  // Prisma 8 PostgreSQL client
  const client = postgres({
    contractJson,
    url: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    db = client;
    return db;
  } catch (error) {
    await client.close();
    throw error;
  }
};

const getDB = () => {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
};

const closeDB = async () => {
  if (db) {
    await db.close();
    db = null;
  }
};

module.exports = {
  connectDB,
  getDB,
  closeDB,
};