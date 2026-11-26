const express = require("express");

const { getDB } = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// ============================================
// POST /api/contact
// Create contact message
// ============================================
router.post("/", async (req, res) => {
  try {
    const db = getDB();

    const {
      name,
      email,
      phone,
      message,
    } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required",
      });
    }

    const contactMessage =
      await db.orm.public.ContactMessage.create({
        name: name.trim(),
        email: email.trim(),
        phone: phone ? phone.trim() : null,
        message: message.trim(),
      });

    return res.status(201).json({
      success: true,
      message: "Contact message submitted successfully",
      contactMessage,
    });
  } catch (error) {
    console.error(
      "Create contact message error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to submit contact message",
      error: error.message,
    });
  }
});

// ============================================
// GET /api/contact
// Get all contact messages
// ============================================
router.get("/", adminAuth, async (req, res) => {
  try {
    const db = getDB();

    const messages =
      await db.orm.public.ContactMessage.all();

    return res.json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error(
      "Get contact messages error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact messages",
      error: error.message,
    });
  }
});

// ============================================
// GET /api/contact/:id
// Get single contact message
// ============================================
router.get("/:id", adminAuth, async (req, res) => {
  try {
    const db = getDB();

    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    const contactMessage =
      await db.orm.public.ContactMessage.first({
        id,
      });

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    return res.json({
      success: true,
      contactMessage,
    });
  } catch (error) {
    console.error(
      "Get contact message error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact message",
      error: error.message,
    });
  }
});

// ============================================
// DELETE /api/contact/:id
// Delete contact message
// ============================================
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const db = getDB();

    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    // Check if message exists
    const existingMessage =
      await db.orm.public.ContactMessage.first({
        id,
      });

    if (!existingMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    // Delete message
    await db.orm.public.ContactMessage
      .where({ id })
      .delete();

    return res.json({
      success: true,
      message: "Contact message deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete contact message error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete contact message",
      error: error.message,
    });
  }
});

module.exports = router;