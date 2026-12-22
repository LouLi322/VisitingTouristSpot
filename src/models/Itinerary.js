import mongoose from "mongoose";

const spotItemSchema = new mongoose.Schema(
  {
    sourceType: {
      type: String,
      enum: ["attraction", "google_place"],
      required: true,
    },
    // Present when sourceType === "attraction"
    attraction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attraction",
      default: null,
    },
    // Present when sourceType === "google_place"
    googlePlaceId: {
      type: String,
      trim: true,
      default: null,
    },
    // Optional lightweight snapshot so Google Places render cleanly without extra lookups
    placeSnapshot: {
      name: { type: String, trim: true },
      address: { type: String, trim: true },
      location: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
        },
      },
    },
    // Controls sequence within the day's itinerary
    order: {
      type: Number,
      required: true,
      default: 10,
    },
  },
  { _id: false },
);

const itinerarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Itinerary is required"],
      trim: true,
      maxlength: [60, "Title cannot exceed 60 characters"],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    spots: [spotItemSchema],
    dayNumber: { type: Number },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const Itinerary = mongoose.model("Itinerary", itinerarySchema);
export default Itinerary;
