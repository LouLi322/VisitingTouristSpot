import express from "express";
import {
  postNearbySpots,
  searchSpots,
  getAttractions,
  createAttraction,
  updateAttraction,
  deleteAttraction,
} from "../controllers/attractionController.js";
import verifyJWT from "../middlewares/auth.js";

const attractionRouter = express.Router();

//!Public routes
attractionRouter.get("/", getAttractions);
attractionRouter.post("/nearby", postNearbySpots);
attractionRouter.post("/search", searchSpots);

//!Private routes
attractionRouter.post("/", verifyJWT, createAttraction);
attractionRouter.patch("/:attractionId", verifyJWT, updateAttraction);
attractionRouter.delete("/:attractionId", verifyJWT, deleteAttraction);

export default attractionRouter;
