import appConfig from "../config/appConfig";
import Itinerary from "../models/Itinerary";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";

// !Desc: Create a new itinerary
// !route: POST /api/v1/itineraries
// !Access: Private
const createItinerary = async (req, res) => {};

// ?Desc: Add a spot(place/attraction) to a itinerary
// ?route: POST /api/v1/itineraries/:itineraryId/add/:spotId ?
// ?Access: Private
const addSpotToItinerary = async (req, res) => {};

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
