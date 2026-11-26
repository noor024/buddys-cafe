require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});
require("temporal-polyfill/global");
const express = require("express");
const cors = require("cors");

const {
  connectDB,
  closeDB,
} = require("./config/db");
const getJwtSecret = require("./config/jwtSecret");

const authRoutes = require("./routes/auth");
const menuRoutes = require("./routes/menu");
const orderRoutes = require("./routes/orders");
const bookingRoutes = require("./routes/bookings");
const contactRoutes = require("./routes/contact");
const adminRoutes = require("./routes/admin");


const app = express();

// ================================
// Middleware
// ================================

const corsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const corsOptions =
  corsOrigins.length > 0
    ? { origin: corsOrigins }
    : process.env.NODE_ENV === "production"
      ? { origin: false }
      : undefined;

app.use(cors(corsOptions));
app.use(express.json());

// ================================
// Routes
// ================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Buddy Cafe API is running ☕",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Buddy Cafe backend is healthy",
    database: "PostgreSQL + Prisma 8",
  });
});

// Auth routes
app.use("/api/auth", authRoutes);

// Menu routes
app.use("/api/menu", menuRoutes);

// Order routes
app.use("/api/orders", orderRoutes);

// Booking routes
app.use("/api/bookings", bookingRoutes);

// Contact routes
app.use("/api/contact", contactRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// ================================
// Server
// ================================

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    getJwtSecret();
    await connectDB();

    console.log(
      "✅ PostgreSQL + Prisma 8 connected successfully"
    );

    const server = app.listen(PORT, () => {
      console.log(
        `☕ Buddy Cafe server running on http://localhost:${PORT}`
      );
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down...`);

      server.close(async (error) => {
        if (error) {
          console.error(
            "❌ Server shutdown failed:",
            error.message
          );

          process.exitCode = 1;
        }

        try {
          await closeDB();

          console.log("✅ Database connection closed");
        } catch (closeError) {
          console.error(
            "❌ Database shutdown failed:",
            closeError.message
          );

          process.exitCode = 1;
        }
      });
    };

    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error(
      "❌ Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();