import Booking from "../models/Booking.js";
import Car from "../models/Car.js";


const checkAvailability = async (car, pickupDate, returnDate) => {
  const bookings = await Booking.find({
    car,
    pickupDate: { $lte: returnDate },
    returnDate: { $gte: pickupDate },
  });
  return bookings.length === 0;
};


    // API to Check Availability of Cars for the given Date and location

export const checkAvailabilityOfCar = async (req, res) => {
  try {
    const { location, pickupDate, returnDate } = req.body;

    
    const cars = await Car.find({ location, isAvailable: true });

    
    const availableCarsPromises = cars.map(async (car) => {
      const isAvailable = await checkAvailability(car._id, pickupDate, returnDate);
      return { ...car._doc, isAvailable: isAvailable }; 
    });

    let availableCars = await Promise.all(availableCarsPromises);

    availableCars = availableCars.filter(car => car.isAvailable === true);

    res.json({ success: true, availableCars });

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

 //API to Create Booking

export const createBooking = async (req, res) => {
  try {
    const { _id } = req.user;
    const { car, pickupDate, returnDate } = req.body;

    const isAvailable = await checkAvailability(car, pickupDate, returnDate);

    if (!isAvailable) {
      return res.json({ success: false, message: "Car is not available" });
    }

    const carData = await Car.findById(car);

    //Calculate price based on pickupDate and returnDate

    const picked = new Date(pickupDate);
    const returned = new Date(returnDate);
    const noOfDays = Math.ceil((returned - picked) / (1000*60*60*24));
    const totalPrice1= carData.pricePerDay * noOfDays
     const  totalPrice2= carData.pricePerDayInE * noOfDays
   
     
     const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    
     const booking = await Booking.create({
  user: _id,
  car,
  owner: carData.owner,
  pickupDate,
  returnDate,
  price1: totalPrice1,
  price2: totalPrice2,
  status: "pending",
  expiresAt,
});
    

    res.json({ success: true, message: "Booking successful  but  the  booking  expire  after  48 hours" }); //  a success message

  }
  
  catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};


// API to List User Bookings
export const getUserBookings = async (req, res) => {
  try {
    const { _id } = req.user; // Authenticated user's ID

    // Find all bookings made by this user, populate the 'car' field, and sort by creation date
    const bookings = await Booking.find({ user: _id })
      .populate("car")
      .sort({ createdAt: -1 });
       // -1 for descending order (most recent first)
       const now = new Date();
    for (let b of bookings) {
      if (b.status === "pending" && b.expiresAt < now) {
        b.status = "expired";
        await b.save();
      }
    }

    res.json({ success: true, bookings });

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get Owner Bookings

export const getOwnerBookings = async (req, res) => {
  try {
    // Authorization check: Only 'owner' role can access this
    if (req.user.role !== 'owner') {
      return res.json({ success: false, message: "Unauthorized" });
    }

    const bookings = await Booking.find({ owner: req.user._id })
      .populate('car user') // Populate both 'car' and 'user' fields
      .select('-user.password') // Exclude the password from the populated user object
      .sort({ createdAt: -1 }); // Sort by most recent 
      // first
      // AUTO EXPIRE LOGIC
    const now = new Date();
    for (let b of bookings) {
      if (b.status === "pending" && b.expiresAt < now) {
        b.status = "expired";
        await b.save();
      }
    }

    res.json({ success: true, bookings });

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to change Booking Status
export const changeBookingStatus = async (req, res) => {
  try {
    const { _id } = req.user; // Authenticated user's ID
    const { bookingId, status } = req.body; // ID of the booking and new status

    const booking = await Booking.findById(bookingId);

    // Authorization check: Only the owner of the car can change the booking status
    if (booking.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    // Update the booking status
    booking.status = status;
    await booking.save();

    res.json({ success: true, message: "Booking status updated successfully" }); // Assuming a success message

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};





