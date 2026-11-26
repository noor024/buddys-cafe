const express = require("express");

const { getDB } = require("../config/db");
const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const {
  toPaise,
  fromPaise,
  calculateTaxPaise,
} = require("../utils/currency");

const router = express.Router();

// =====================================================
// Helper: Convert Prisma Decimal values to Number
// =====================================================

const formatOrderItem = (item) => {
  if (!item) {
    return null;
  }

  return {
    id: item.id,
    orderId: item.orderId,
    menuItemId: item.menuItemId,
    menuItemName: item.menuItemName,
    quantity: item.quantity,
    price: Number(item.price),
  };
};

// =====================================================
// Helper: Format Order
// =====================================================

const formatOrder = (order, items = [], user = null) => {
  if (!order) {
    return null;
  }

  return {
    id: order.id,
    userId: order.userId,

    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    orderType: order.orderType,
    deliveryAddress: order.deliveryAddress,
    paymentMethod: order.paymentMethod,

    totalAmount: Number(order.totalAmount),
    status: order.status,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,

    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        }
      : null,

    items: items.map(formatOrderItem),
  };
};

// =====================================================
// Helper: Get Order Items
// =====================================================

const getOrderItems = async (db, orderId) => {
  const items = await db.orm.public.OrderItem
    .where({
      orderId,
    })
    .all();

  return Promise.all(
    items.map(async (item) => {
      const menuItem = await db.orm.public.MenuItem.first({
        id: item.menuItemId,
      });

      return {
        ...item,
        menuItemName: menuItem?.name || `Menu item #${item.menuItemId}`,
      };
    })
  );
};

// =====================================================
// POST /api/orders
// Create New Order
// =====================================================

router.post("/", auth, async (req, res) => {
  try {
    const {
      items,
      customerName,
      customerPhone,
      customerEmail,
      orderType,
      deliveryAddress,
      paymentMethod,
    } = req.body;

    // -------------------------------------------------
    // Validate items
    // -------------------------------------------------

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }

    // -------------------------------------------------
    const db = getDB();

    // -------------------------------------------------
    // Check user
    // -------------------------------------------------

    const user = req.user;

    // -------------------------------------------------
    // Validate cart items and calculate subtotal
    // -------------------------------------------------

    const preparedItems = [];
    let subtotalPaise = 0n;

    for (const item of items) {
      const menuItemId = Number(item.menuItemId);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(menuItemId) ||
        menuItemId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid menuItemId",
        });
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Quantity must be a positive integer",
        });
      }

      // -------------------------------------------------
      // Find menu item
      // -------------------------------------------------

      const menuItem =
        await db.orm.public.MenuItem.first({
          id: menuItemId,
        });

      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message:
            `Menu item with ID ${menuItemId} not found`,
        });
      }

      // -------------------------------------------------
      // Check availability
      // -------------------------------------------------

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message:
            `${menuItem.name} is currently unavailable`,
        });
      }

      // -------------------------------------------------
      // Calculate item subtotal
      // -------------------------------------------------

      const itemPricePaise = toPaise(menuItem.price);
      subtotalPaise += itemPricePaise * BigInt(quantity);

      preparedItems.push({
        menuItemId,
        quantity,
        price: fromPaise(itemPricePaise),
      });
    }

    // -------------------------------------------------
    // Calculate 5% tax
    // -------------------------------------------------

    const taxPaise = calculateTaxPaise(subtotalPaise);

    // -------------------------------------------------
    // Final order total
    // -------------------------------------------------

    const totalPaise = subtotalPaise + taxPaise;

    if (totalPaise > BigInt(Number.MAX_SAFE_INTEGER)) {
      return res.status(400).json({
        success: false,
        message: "Order total exceeds the supported amount",
      });
    }

    const totalAmount = fromPaise(totalPaise);

    // -------------------------------------------------
    // Create Order
    // -------------------------------------------------

    const order = await db.orm.public.Order.create({
      userId: user.id,

      customerName:
        customerName !== undefined &&
        customerName !== null
          ? String(customerName).trim()
          : "Customer",

      customerPhone:
        customerPhone !== undefined &&
        customerPhone !== null
          ? String(customerPhone).trim()
          : "",

      customerEmail:
        customerEmail !== undefined &&
        customerEmail !== null
          ? String(customerEmail).trim()
          : "",

      orderType:
        orderType !== undefined &&
        orderType !== null
          ? String(orderType).trim()
          : "Pickup",

      deliveryAddress:
        deliveryAddress !== undefined &&
        deliveryAddress !== null &&
        String(deliveryAddress).trim()
          ? String(deliveryAddress).trim()
          : null,

      paymentMethod:
        paymentMethod !== undefined &&
        paymentMethod !== null
          ? String(paymentMethod).trim()
          : "Pay at café",

      totalAmount,
      status: "PENDING",
    });

    // -------------------------------------------------
    // Create Order Items
    // -------------------------------------------------

    const createdItems = [];

    try {
      for (const item of preparedItems) {
        const orderItem =
          await db.orm.public.OrderItem.create({
            orderId: order.id,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
          });

        createdItems.push(orderItem);
      }
    } catch (itemError) {
      // -------------------------------------------------
      // Cleanup order if order item creation fails
      // -------------------------------------------------

      try {
        await db.orm.public.OrderItem
          .where({
            orderId: order.id,
          })
          .delete();
      } catch (cleanupItemError) {
        console.error(
          "Order item cleanup failed:",
          cleanupItemError.message
        );
      }

      try {
        await db.orm.public.Order
          .where({
            id: order.id,
          })
          .delete();
      } catch (cleanupOrderError) {
        console.error(
          "Order cleanup failed:",
          cleanupOrderError.message
        );
      }

      throw itemError;
    }

    // -------------------------------------------------
    // Response
    // -------------------------------------------------

    return res.status(201).json({
      success: true,
      message: "Order created successfully",

      order: formatOrder(
        order,
        createdItems,
        user
      ),
    });
  } catch (error) {
    console.error(
      "Create order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    });
  }
});

// =====================================================
// GET /api/orders
// Get All Orders
//
// Optional:
// ?status=PENDING
// ?userId=1
// =====================================================

router.get("/", auth, async (req, res) => {
  try {
    const { status } = req.query;

    const db = getDB();

    let query = db.orm.public.Order.where({
      userId: req.user.id,
    });

    // -------------------------------------------------
    // Filter by status
    // -------------------------------------------------

    if (status) {
      query = query.where({
        status: status.trim().toUpperCase(),
      });
    }

    // -------------------------------------------------
    // -------------------------------------------------
    // Get orders
    // -------------------------------------------------

    const orders = await query
      .orderBy((order) =>
        order.createdAt.desc()
      )
      .all();

    // -------------------------------------------------
    // Build complete order response
    // -------------------------------------------------

    const formattedOrders = [];

    for (const order of orders) {
      const items = await getOrderItems(
        db,
        order.id
      );

      let user = null;

      if (order.userId) {
        user = await db.orm.public.User.first({
          id: order.userId,
        });
      }

      formattedOrders.push(
        formatOrder(
          order,
          items,
          user
        )
      );
    }

    return res.status(200).json({
      success: true,
      count: formattedOrders.length,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error(
      "Get orders error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});

// =====================================================
// GET /api/orders/:id
// Get Single Order
// =====================================================

router.get("/:id", auth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const db = getDB();

    // -------------------------------------------------
    // Find order
    // -------------------------------------------------

    const order =
      await db.orm.public.Order.first({
        id,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.userId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "You cannot access this order",
      });
    }

    // -------------------------------------------------
    // Get order items
    // -------------------------------------------------

    const items = await getOrderItems(
      db,
      order.id
    );

    // -------------------------------------------------
    // Get user
    // -------------------------------------------------

    let user = null;

    if (order.userId) {
      user = await db.orm.public.User.first({
        id: order.userId,
      });
    }

    return res.status(200).json({
      success: true,
      order: formatOrder(
        order,
        items,
        user
      ),
    });
  } catch (error) {
    console.error(
      "Get order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
      error: error.message,
    });
  }
});

// =====================================================
// PUT /api/orders/:id
// Update Order Status
// =====================================================

router.put("/:id", adminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const {
      status,
    } = req.body;

    // -------------------------------------------------
    // Validate status
    // -------------------------------------------------

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Order status is required",
      });
    }

    const normalizedStatus =
      String(status)
        .trim()
        .toUpperCase();

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "READY",
      "COMPLETED",
      "CANCELLED",
    ];

    if (
      !allowedStatuses.includes(
        normalizedStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid order status",
        allowedStatuses,
      });
    }

    const db = getDB();

    // -------------------------------------------------
    // Update order
    // -------------------------------------------------

    const order =
      await db.orm.public.Order
        .where({
          id,
        })
        .update({
          status: normalizedStatus,
        });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // -------------------------------------------------
    // Get items
    // -------------------------------------------------

    const items = await getOrderItems(
      db,
      order.id
    );

    // -------------------------------------------------
    // Get user
    // -------------------------------------------------

    let user = null;

    if (order.userId) {
      user = await db.orm.public.User.first({
        id: order.userId,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Order status updated successfully",

      order: formatOrder(
        order,
        items,
        user
      ),
    });
  } catch (error) {
    console.error(
      "Update order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update order",
      error: error.message,
    });
  }
});

// =====================================================
// DELETE /api/orders/:id
// Delete Order
// =====================================================

router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const db = getDB();

    // -------------------------------------------------
    // Find order first
    // -------------------------------------------------

    const order =
      await db.orm.public.Order.first({
        id,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // -------------------------------------------------
    // Get items before deletion
    // -------------------------------------------------

    const items = await getOrderItems(
      db,
      order.id
    );

    // -------------------------------------------------
    // Delete order items first
    // -------------------------------------------------

    await db.orm.public.OrderItem
      .where({
        orderId: order.id,
      })
      .delete();

    // -------------------------------------------------
    // Delete order
    // -------------------------------------------------

    const deletedOrder =
      await db.orm.public.Order
        .where({
          id: order.id,
        })
        .delete();

    if (!deletedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order could not be deleted",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",

      order: formatOrder(
        deletedOrder,
        items
      ),
    });
  } catch (error) {
    console.error(
      "Delete order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
      error: error.message,
    });
  }
});

// =====================================================
// Export Router
// =====================================================

module.exports = router;