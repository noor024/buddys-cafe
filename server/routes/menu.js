
const express = require("express");
const { getDB } = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// Format menu item
const formatMenuItem = (item) => {
  if (!item) return null;

  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: Number(item.price),
    image: item.image,
    category: item.category,
    isAvailable: item.isAvailable,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

// GET /api/menu
// Customers: available items only
// Admin: all items with ?all=true and valid admin token
router.get(
  "/",
  (req, res, next) => {
    if (req.query.all === "true") {
      return adminAuth(req, res, next);
    }

    next();
  },
  async (req, res) => {
    try {
      const db = getDB();
      const { category, all } = req.query;

      let query = db.orm.public.MenuItem;

      if (category) {
        query = query.where({
          category: category.trim(),
        });
      }

      if (all !== "true") {
        query = query.where({
          isAvailable: true,
        });
      }

      const menuItems = await query
        .orderBy((item) => item.createdAt.desc())
        .all();

      return res.status(200).json({
        success: true,
        count: menuItems.length,
        menu: menuItems.map(formatMenuItem),
      });
    } catch (error) {
      console.error("Get menu error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch menu",
        error: error.message,
      });
    }
  }
);

// GET /api/menu/:id
// Public: available items only
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const db = getDB();
    const menuItem = await db.orm.public.MenuItem.first({ id });

    if (!menuItem || !menuItem.isAvailable) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      success: true,
      menuItem: formatMenuItem(menuItem),
    });
  } catch (error) {
    console.error("Get menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch menu item",
      error: error.message,
    });
  }
});

// POST /api/menu
// Admin: create menu item
router.post("/", adminAuth, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      category,
      isAvailable,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, price and category are required",
      });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    const db = getDB();

    const menuItem = await db.orm.public.MenuItem.create({
      name: name.trim(),
      description: description
        ? String(description).trim()
        : null,
      price: parsedPrice,
      image: image ? String(image).trim() : null,
      category: category.trim(),
      isAvailable:
        isAvailable === undefined
          ? true
          : Boolean(isAvailable),
    });

    return res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      menuItem: formatMenuItem(menuItem),
    });
  } catch (error) {
    console.error("Create menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create menu item",
      error: error.message,
    });
  }
});

// PUT /api/menu/:id
// Admin: update menu item
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const {
      name,
      description,
      price,
      image,
      category,
      isAvailable,
    } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      updateData.name = name.trim();
    }

    if (description !== undefined) {
      updateData.description =
        description === null
          ? null
          : String(description).trim();
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number",
        });
      }

      updateData.price = parsedPrice;
    }

    if (image !== undefined) {
      updateData.image =
        image === null
          ? null
          : String(image).trim();
    }

    if (category !== undefined) {
      if (
        typeof category !== "string" ||
        !category.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty",
        });
      }

      updateData.category = category.trim();
    }

    if (isAvailable !== undefined) {
      updateData.isAvailable = Boolean(isAvailable);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    const db = getDB();
    const existingItem = await db.orm.public.MenuItem.first({ id });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    const menuItem = await db.orm.public.MenuItem
      .where({ id })
      .update(updateData);

    return res.status(200).json({
      success: true,
      message: "Menu item updated successfully",
      menuItem: formatMenuItem(menuItem),
    });
  } catch (error) {
    console.error("Update menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update menu item",
      error: error.message,
    });
  }
});

// DELETE /api/menu/:id
// Admin: permanently delete menu item and its order-item references
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const db = getDB();

    const deletedMenuItem = await db.transaction(async (tx) => {
      const menuItem = await tx.orm.public.MenuItem.first({ id });

      if (!menuItem) {
        return null;
      }

      await tx.orm.public.OrderItem
        .where({ menuItemId: id })
        .delete();

      return tx.orm.public.MenuItem
        .where({ id })
        .delete();
    });

    if (!deletedMenuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Menu item and its order history references deleted successfully.",
    });
  } catch (error) {
    console.error("Delete menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete menu item",
      error: error.message,
    });
  }
});

module.exports = router;
