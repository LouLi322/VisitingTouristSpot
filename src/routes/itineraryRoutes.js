import express from "express";
import {
  createItinerary,
  addSpotToItinerary,
  getUserItineraries,
  getItineraryById,
  removeSpotFromItinerary,
  updateItinerary,
  deleteItinerary,
} from "../controllers/itineraryController";
import verifyJWT from "../middlewares/auth";

const itineraryRouter = express.Router();

itineraryRouter.post("/", verifyJWT, createItinerary);

export default itineraryRouter;
