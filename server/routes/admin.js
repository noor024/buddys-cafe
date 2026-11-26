
const express = require("express");

const adminAuth = require("../middleware/adminAuth");
const { getDB } = require("../config/db");

const router = express.Router();

// Allowed order statuses
const ALLOWED_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
];

/*
=================================================
GET /api/admin/test
Admin authentication test
=================================================
*/
router.get("/test", adminAuth, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin access granted",
    admin: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

/*
=================================================
GET /api/admin/orders
Get all orders for admin
=================================================
*/
router.get("/orders", adminAuth, async (req, res) => {
  try {
    const db = getDB();

    // Fetch all orders
    const orders = await db.orm.public.Order.all();

    const formattedOrders = [];

    for (const order of orders) {
      // Fetch customer
      let user = null;

      if (order.userId) {
        user = await db.orm.public.User
          .where({
            id: order.userId,
          })
          .first();
      }

      // Fetch order items
      const orderItems = await db.orm.public.OrderItem
        .where({
          orderId: order.id,
        })
        .all();

      const items = [];

      for (const item of orderItems) {
        const menuItem = await db.orm.public.MenuItem
          .where({
            id: item.menuItemId,
          })
          .first();

        items.push({
          id: item.id,
          orderId: item.orderId,
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: item.price,

          menuItem: menuItem
            ? {
                id: menuItem.id,
                name: menuItem.name,
                description: menuItem.description,
                category: menuItem.category,
                image: menuItem.image,
                isAvailable: menuItem.isAvailable,
              }
            : null,
        });
      }

      // Format order response
      formattedOrders.push({
        id: order.id,
        userId: order.userId,

        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,

        orderType: order.orderType,
        deliveryAddress: order.deliveryAddress,

        paymentMethod: order.paymentMethod,

        totalAmount: order.totalAmount,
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

        items,
      });
    }

    // Sort newest orders first.
    // Prisma 8 DateTime values are Temporal.Instant.
    formattedOrders.sort((a, b) => {
      const aTime = a.createdAt
        ? Number(a.createdAt.epochMilliseconds)
        : 0;

      const bTime = b.createdAt
        ? Number(b.createdAt.epochMilliseconds)
        : 0;

      return bTime - aTime;
    });

    return res.status(200).json({
      success: true,
      count: formattedOrders.length,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Admin orders fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});

/*
=================================================
PUT /api/admin/orders/:id/status
Update order status
Admin only
=================================================
*/
router.put(
  "/orders/:id/status",
  adminAuth,
  async (req, res) => {
    try {
      const db = getDB();

      const orderId = Number(req.params.id);
      const status =
        typeof req.body.status === "string"
          ? req.body.status.trim().toUpperCase()
          : "";

      // Validate order ID
      if (
        !Number.isInteger(orderId) ||
        orderId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID",
        });
      }

      // Validate status
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
          allowedStatuses: ALLOWED_STATUSES,
        });
      }

      // Check order exists
      const existingOrder = await db.orm.public.Order
        .where({
          id: orderId,
        })
        .first();

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      // Update status in database
      await db.orm.public.Order
        .where({
          id: orderId,
        })
        .update({
          status: status,
        });

      return res.status(200).json({
        success: true,
        message: "Order status updated successfully",
        order: {
          id: orderId,
          status: status,
        },
      });
    } catch (error) {
      console.error(
        "Admin order status update error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to update order status",
        error: error.message,
      });
    }
  }
);

/*
=================================================
EXPORT ROUTER
=================================================
*/
module.exports = router;
