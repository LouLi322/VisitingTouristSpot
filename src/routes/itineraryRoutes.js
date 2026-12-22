import express from "express";
import {
  createItinerary,
  addSpotToItinerary,
  getUserItineraries,
  getItineraryById,
  removeSpotFromItinerary,
  updateItinerary,
  deleteItinerary,
} from "../controllers/itineraryController.js";
import verifyJWT from "../middlewares/auth.js";

const itineraryRouter = express.Router();

itineraryRouter.post("/", verifyJWT, createItinerary);
itineraryRouter.post(
  "/:itineraryId/add/:dataId",
  verifyJWT,
  addSpotToItinerary,
);

export default itineraryRouter;
