import express from "express";
import {
  changeBookingStatus,
  checkAvailabilityOfCar,
  createBooking,
  getOwnerBookings,
  getUserBookings
} from "../controllers/bookingController.js";
import { protect } from "../middleware/auth.js";
 // Your authentication middleware

const bookingRouter = express.Router();

// Route to check car availability for given dates and location
bookingRouter.post('/check-availability', checkAvailabilityOfCar);

// Route to create a new booking (requires authentication)
bookingRouter.post('/create', protect, createBooking);

// Route to get all bookings made by the authenticated user (requires authentication)
bookingRouter.get('/user', protect, getUserBookings);

// Route to get all bookings for cars owned by the authenticated user (requires authentication and owner role)
bookingRouter.get('/owner',protect, getOwnerBookings);

// Route to change the status of a booking (requires authentication and owner role)
bookingRouter.post('/change-status', protect, changeBookingStatus);


export default bookingRouter;
