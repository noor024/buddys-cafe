const express = require("express");



const { getDB } = require("../config/db");
const adminAuth = require("../middleware/adminAuth");



const router = express.Router();



// =====================================================

// Temporal Helper

// Prisma 8 PostgreSQL temporal codec expects

// Temporal.Instant instead of JavaScript Date.

// =====================================================



const getTemporalInstant = (value) => {

  if (!value) {

    return null;

  }



  try {

    const { Temporal } = require("temporal-polyfill");



    return Temporal.Instant.from(

      new Date(value).toISOString()

    );

  } catch (error) {

    return null;

  }

};



// =====================================================

// Helper: Format Booking

// =====================================================



const formatBooking = (booking, user = null) => {

  if (!booking) {

    return null;

  }



  return {

    id: booking.id,

    userId: booking.userId,

    name: booking.name,

    email: booking.email,

    phone: booking.phone,

    bookingDate: booking.bookingDate,

    guests: booking.guests,

    message: booking.message,

    status: booking.status,

    createdAt: booking.createdAt,

    updatedAt: booking.updatedAt,



    user: user

      ? {

          id: user.id,

          name: user.name,

          email: user.email,

          phone: user.phone,

          role: user.role,

        }

      : null,

  };

};



// =====================================================

// POST /api/bookings

// Create New Booking

// =====================================================



router.post("/", async (req, res) => {

  try {

    const {

      userId,

      name,

      email,

      phone,

      bookingDate,

      guests,

      message,

    } = req.body;



    // -------------------------------------------------

    // Required fields

    // -------------------------------------------------



    if (

      !name ||

      !email ||

      !phone ||

      !bookingDate ||

      guests === undefined

    ) {

      return res.status(400).json({

        success: false,

        message:

          "Name, email, phone, bookingDate and guests are required",

      });

    }



    // -------------------------------------------------

    // Validate userId

    // -------------------------------------------------



    let parsedUserId = null;



    if (userId !== undefined && userId !== null) {

      parsedUserId = Number(userId);



      if (

        !Number.isInteger(parsedUserId) ||

        parsedUserId <= 0

      ) {

        return res.status(400).json({

          success: false,

          message: "Invalid userId",

        });

      }

    }



    // -------------------------------------------------

    // Validate guests

    // -------------------------------------------------



    const parsedGuests = Number(guests);



    if (

      !Number.isInteger(parsedGuests) ||

      parsedGuests <= 0

    ) {

      return res.status(400).json({

        success: false,

        message: "Guests must be a positive integer",

      });

    }



    // -------------------------------------------------

    // Convert booking date to Temporal.Instant

    // -------------------------------------------------



    const parsedBookingDate =

      getTemporalInstant(bookingDate);



    if (!parsedBookingDate) {

      return res.status(400).json({

        success: false,

        message: "Invalid booking date",

      });

    }



    // -------------------------------------------------

    // Validate email

    // -------------------------------------------------



    const normalizedEmail = String(email)

      .trim()

      .toLowerCase();



    const emailRegex =

      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;



    if (!emailRegex.test(normalizedEmail)) {

      return res.status(400).json({

        success: false,

        message: "Invalid email address",

      });

    }



    const db = getDB();



    // -------------------------------------------------

    // Check user

    // -------------------------------------------------



    let user = null;



    if (parsedUserId !== null) {

      user = await db.orm.public.User.first({

        id: parsedUserId,

      });



      if (!user) {

        return res.status(404).json({

          success: false,

          message: "User not found",

        });

      }

    }



    // -------------------------------------------------

    // Create booking

    // -------------------------------------------------



    const booking =

      await db.orm.public.Booking.create({

        userId: parsedUserId,

        name: String(name).trim(),

        email: normalizedEmail,

        phone: String(phone).trim(),

        bookingDate: parsedBookingDate,

        guests: parsedGuests,

        message: message

          ? String(message).trim()

          : null,

        status: "PENDING",

      });



    return res.status(201).json({

      success: true,

      message: "Booking created successfully",



      booking: formatBooking(

        booking,

        user

      ),

    });

  } catch (error) {

    console.error(

      "Create booking error:",

      error

    );



    return res.status(500).json({

      success: false,

      message: "Failed to create booking",

      error: error.message,

    });

  }

});



// =====================================================

// GET /api/bookings

// Get All Bookings

// =====================================================



router.get("/", adminAuth, async (req, res) => {

  try {

    const {

      status,

      userId,

    } = req.query;



    const db = getDB();



    let query = db.orm.public.Booking;



    // -------------------------------------------------

    // Filter by status

    // -------------------------------------------------



    if (status) {

      query = query.where({

        status: String(status)

          .trim()

          .toUpperCase(),

      });

    }



    // -------------------------------------------------

    // Filter by user

    // -------------------------------------------------



    if (userId !== undefined) {

      const parsedUserId = Number(userId);



      if (

        !Number.isInteger(parsedUserId) ||

        parsedUserId <= 0

      ) {

        return res.status(400).json({

          success: false,

          message: "Invalid userId",

        });

      }



      query = query.where({

        userId: parsedUserId,

      });

    }



    // -------------------------------------------------

    // Get bookings

    // -------------------------------------------------



    const bookings = await query

      .orderBy((booking) =>

        booking.createdAt.desc()

      )

      .all();



    // -------------------------------------------------

    // Format bookings

    // -------------------------------------------------



    const formattedBookings = [];



    for (const booking of bookings) {

      let user = null;



      if (booking.userId) {

        user = await db.orm.public.User.first({

          id: booking.userId,

        });

      }



      formattedBookings.push(

        formatBooking(

          booking,

          user

        )

      );

    }



    return res.status(200).json({

      success: true,

      count: formattedBookings.length,

      bookings: formattedBookings,

    });

  } catch (error) {

    console.error(

      "Get bookings error:",

      error

    );



    return res.status(500).json({

      success: false,

      message: "Failed to fetch bookings",

      error: error.message,

    });

  }

});



// =====================================================

// GET /api/bookings/:id

// Get Single Booking

// =====================================================



router.get("/:id", adminAuth, async (req, res) => {

  try {

    const id = Number(req.params.id);



    if (

      !Number.isInteger(id) ||

      id <= 0

    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid booking ID",

      });

    }



    const db = getDB();



    const booking =

      await db.orm.public.Booking.first({

        id,

      });



    if (!booking) {

      return res.status(404).json({

        success: false,

        message: "Booking not found",

      });

    }



    let user = null;



    if (booking.userId) {

      user = await db.orm.public.User.first({

        id: booking.userId,

      });

    }



    return res.status(200).json({

      success: true,

      booking: formatBooking(

        booking,

        user

      ),

    });

  } catch (error) {

    console.error(

      "Get booking error:",

      error

    );



    return res.status(500).json({

      success: false,

      message: "Failed to fetch booking",

      error: error.message,

    });

  }

});



// =====================================================

// PUT /api/bookings/:id

// Update Booking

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

        message: "Invalid booking ID",

      });

    }



    const {

      name,

      email,

      phone,

      bookingDate,

      guests,

      message,

      status,

    } = req.body;



    const updateData = {};



    // -------------------------------------------------

    // Name

    // -------------------------------------------------



    if (name !== undefined) {

      if (!String(name).trim()) {

        return res.status(400).json({

          success: false,

          message: "Name cannot be empty",

        });

      }



      updateData.name =

        String(name).trim();

    }



    // -------------------------------------------------

    // Email

    // -------------------------------------------------



    if (email !== undefined) {

      const normalizedEmail =

        String(email)

          .trim()

          .toLowerCase();



      const emailRegex =

        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;



      if (!emailRegex.test(normalizedEmail)) {

        return res.status(400).json({

          success: false,

          message: "Invalid email address",

        });

      }



      updateData.email =

        normalizedEmail;

    }



    // -------------------------------------------------

    // Phone

    // -------------------------------------------------



    if (phone !== undefined) {

      if (!String(phone).trim()) {

        return res.status(400).json({

          success: false,

          message: "Phone cannot be empty",

        });

      }



      updateData.phone =

        String(phone).trim();

    }



    // -------------------------------------------------

    // Booking Date

    // -------------------------------------------------



    if (bookingDate !== undefined) {

      const parsedBookingDate =

        getTemporalInstant(bookingDate);



      if (!parsedBookingDate) {

        return res.status(400).json({

          success: false,

          message: "Invalid booking date",

        });

      }



      updateData.bookingDate =

        parsedBookingDate;

    }



    // -------------------------------------------------

    // Guests

    // -------------------------------------------------



    if (guests !== undefined) {

      const parsedGuests =

        Number(guests);



      if (

        !Number.isInteger(parsedGuests) ||

        parsedGuests <= 0

      ) {

        return res.status(400).json({

          success: false,

          message:

            "Guests must be a positive integer",

        });

      }



      updateData.guests =

        parsedGuests;

    }



    // -------------------------------------------------

    // Message

    // -------------------------------------------------



    if (message !== undefined) {

      updateData.message =

        message === null

          ? null

          : String(message).trim();

    }



    // -------------------------------------------------

    // Status

    // -------------------------------------------------



    if (status !== undefined) {

      const normalizedStatus =

        String(status)

          .trim()

          .toUpperCase();



      const allowedStatuses = [

        "PENDING",

        "CONFIRMED",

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

          message: "Invalid booking status",

          allowedStatuses,

        });

      }



      updateData.status =

        normalizedStatus;

    }



    // -------------------------------------------------

    // No update fields

    // -------------------------------------------------



    if (

      Object.keys(updateData).length === 0

    ) {

      return res.status(400).json({

        success: false,

        message:

          "No fields provided for update",

      });

    }



    const db = getDB();



    // -------------------------------------------------

    // Update

    // -------------------------------------------------



    const booking =

      await db.orm.public.Booking

        .where({

          id,

        })

        .update(updateData);



    if (!booking) {

      return res.status(404).json({

        success: false,

        message: "Booking not found",

      });

    }



    let user = null;



    if (booking.userId) {

      user = await db.orm.public.User.first({

        id: booking.userId,

      });

    }



    return res.status(200).json({

      success: true,

      message:

        "Booking updated successfully",



      booking: formatBooking(

        booking,

        user

      ),

    });

  } catch (error) {

    console.error(

      "Update booking error:",

      error

    );



    return res.status(500).json({

      success: false,

      message: "Failed to update booking",

      error: error.message,

    });

  }

});



// =====================================================

// DELETE /api/bookings/:id

// Delete Booking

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

        message: "Invalid booking ID",

      });

    }



    const db = getDB();



    const booking =

      await db.orm.public.Booking.first({

        id,

      });



    if (!booking) {

      return res.status(404).json({

        success: false,

        message: "Booking not found",

      });

    }



    const deletedBooking =

      await db.orm.public.Booking

        .where({

          id,

        })

        .delete();



    if (!deletedBooking) {

      return res.status(404).json({

        success: false,

        message: "Booking could not be deleted",

      });

    }



    let user = null;



    if (deletedBooking.userId) {

      user = await db.orm.public.User.first({

        id: deletedBooking.userId,

      });

    }



    return res.status(200).json({

      success: true,

      message:

        "Booking deleted successfully",



      booking: formatBooking(

        deletedBooking,

        user

      ),

    });

  } catch (error) {

    console.error(

      "Delete booking error:",

      error

    );



    return res.status(500).json({

      success: false,

      message: "Failed to delete booking",

      error: error.message,

    });

  }

});



// =====================================================

// Export Router

// =====================================================



module.exports = router;