import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGODB_URI}/car-rental`, {
      serverSelectionTimeoutMS: 30000,
    });

    console.log("Database Connected");
  } catch (error) {
    console.log("DB Connection Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
