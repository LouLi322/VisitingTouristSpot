import appConfig from "../config/appConfig.js";
import Attraction from "../models/Attraction.js";
import Itinerary from "../models/Itinerary.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const getNextOrder = (spots = []) => {
  if (!spots.length) return 10;
  const maxOrder = spots.reduce(
    (max, item) =>
      typeof item.order === "number" && item.order > max ? item.order : max,
    0,
  );
  return maxOrder + 10;
};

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

// Desc: Add a spot(place/attraction) to a itinerary
// route: POST /api/v1/itineraries/:itineraryId/add/:dataId
// Access: Private
const addSpotToItinerary = async (req, res) => {
  const { itineraryId, dataId } = req.params;

  if (!itineraryId || !dataId) {
    throw new ApiError(400, "Itinerary and Spot are required");
  }

  const itinerary = await Itinerary.findOne({
    _id: itineraryId,
    owner: req.user._id,
  });

  if (!itinerary) {
    throw new ApiError(404, "Itinerary not found or you don't have permission");
  }

  const nextOrder = getNextOrder(itinerary.spots);
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(dataId);

  if (isValidObjectId) {
    const attraction = await Attraction.findById(dataId);
    if (!attraction) {
      throw new ApiError(404, "Attraction not found");
    }

    itinerary.spots.push({
      sourceType: "attraction",
      attraction: attraction._id,
      googlePlaceId: null,
      order: nextOrder,
    });
  } else {
    const googlePlaceId = dataId.trim();
    if (!googlePlaceId) {
      throw new ApiError(400, "Invalid Google Place ID");
    }

    const { name, address, location } = req.body || {};

    itinerary.spots.push({
      sourceType: "google_place",
      attraction: null,
      googlePlaceId,
      ...(name || address || location
        ? {
            placeSnapshot: {
              ...(name ? { name } : {}),
              ...(address ? { address } : {}),
              ...(location ? { location } : {}),
            },
          }
        : {}),
      order: nextOrder,
    });
  }

  await itinerary.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { itinerary }, "Spot added to itinerary"));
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
