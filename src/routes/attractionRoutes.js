import express from "express";
import {
  postNearbyPlaces,
  searchPlaces,
  getSpotByDataId,
  getAttractions,
  createAttraction,
  updateAttraction,
  deleteAttraction,
} from "../controllers/attractionController.js";
import verifyJWT from "../middlewares/auth.js";

const attractionRouter = express.Router();

//!Public routes
attractionRouter.get("/", getAttractions);
attractionRouter.get("/:dataId", getSpotByDataId);
attractionRouter.post("/nearby", postNearbyPlaces);
attractionRouter.post("/search", searchPlaces);

//!Private routes
attractionRouter.post("/", verifyJWT, createAttraction);
attractionRouter.patch("/:attractionId", verifyJWT, updateAttraction);
attractionRouter.delete("/:attractionId", verifyJWT, deleteAttraction);

export default attractionRouter;
