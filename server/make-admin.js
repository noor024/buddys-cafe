const path = require("path");

const { Temporal } = require("temporal-polyfill");

globalThis.Temporal = Temporal;

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const { default: postgres } = require(
  "@prisma/orm-postgres/runtime"
);

const contractJson = require(
  path.join(
    __dirname,
    "prisma",
    "contract.json"
  )
);

const db = postgres({
  contractJson,
  url: process.env.DATABASE_URL,
});

async function makeAdmin() {
  try {
    const user = await db.orm.public.User
      .where({
        email: "itz.sanu024@gmail.com",
      })
      .first();

    if (!user) {
      console.log("❌ User not found");
      return;
    }

    await db.orm.public.User
      .where({
        id: user.id,
      })
      .update({
        role: "ADMIN",
      });

    console.log("✅ Admin role updated successfully");

    console.log({
      id: user.id,
      name: user.name,
      email: user.email,
      role: "ADMIN",
    });
  } catch (error) {
    console.error("❌ Failed:", error.message);
  } finally {
    await db.close();
  }
}

makeAdmin();