import appConfig from "../config/appConfig.js";
import Itinerary from "../models/Itinerary.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// Desc: Create a new itinerary
// route: POST /api/v1/itineraries
// Access: Private
const createItinerary = async (req, res) => {
  const { title, description, isPublic = true } = req.body;
  if (!title || !title.trim()) {
    throw new ApiError(400, "Itinerary title is required");
  }
  const itinerary = await Itinerary.create({
    title,
    description: description || "",
    owner: req.user._id,
    isPublic: Boolean(isPublic) || true,
  });
  return res
    .status(201)
    .json(
      new ApiResponse(201, { itinerary }, "Itinerary created successfully"),
    );
};

// ?Desc: Add a spot(place/attraction) to a itinerary
// ?route: POST /api/v1/itineraries/:itineraryId/add/:dataId 
// ?Access: Private
const addSpotToItinerary = async (req, res) => {
  
};

// !Desc: Get user's itineraries with spots info
// !route: GET /api/v1/itineraries/user/:userId
// !Access: Private
const getUserItineraries = async (req, res) => {};

// !Desc: Get detailed information about a specific itinerary
// !route: GET /api/v1/itineraries/:itineraryId
// !Access: Public
const getItineraryById = async (req, res) => {};

// ?Desc: Remove a spot(place/attraction) from a itinerary
// ?route: PATCH /api/v1/itineraries/:itineraryId/remove/:spotId ?
// ?Access: Private
const removeSpotFromItinerary = async (req, res) => {};

// !Desc: Update itinerary details (title, description, privacy)
// !route: PATCH /api/v1/itineraries/:itineraryId
// !Access: Private
const updateItinerary = async (req, res) => {};

// !Desc: Delete a itinerary
// !route: DELETE /api/v1/itineraries/:itineraryId
// !Access: Private
const deleteItinerary = async (req, res) => {};

export {
  createItinerary,
  addSpotToItinerary,
  getUserItineraries,
  getItineraryById,
  removeSpotFromItinerary,
  updateItinerary,
  deleteItinerary,
};
