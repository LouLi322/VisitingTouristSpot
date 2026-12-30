import mongoose from "mongoose";

const attractionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Attraction name is required"],
      trim: true,
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    registrant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Registrant is required"],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    lat: {
      type: Number,
      required: [true, "Latitude is required"],
      min: [-90, "Latitude must be between -90 and 90"],
      max: [90, "Latitude must be between -90 and 90"],
    },
    lng: {
      type: Number,
      required: [true, "Longitude is required"],
      min: [-180, "Longitude must be between -180 and 180"],
      max: [180, "Longitude must be between -180 and 180"],
    },
    tags: {
      type: String,
      enum: {
        values: ["custom", "favorite", "attraction", "food", "cafe", "parking"],
        message: "{VALUE} is not a valid tag",
      },
      default: "custom",
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: "#3b82f6",
      match: [
        /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
        "Please provide a valid hex color code",
      ],
    },
    externalId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    // toJSON: {
    //   virtuals: true,
    //   transform: (_doc, ret) => {
    //     ret.id = ret._id ? ret._id.toString() : ret.id;
    //     delete ret.__v;
    //     return ret;
    //   },
    // },
  },
);

const Attraction = mongoose.model("Attraction", attractionSchema);
export default Attraction;
