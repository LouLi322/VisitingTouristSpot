import mongoose from "mongoose";
import appConfig from "../config/appConfig.js";
import Attraction from "../models/Attraction.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

function normalizeAttraction(doc) {
  return {
    id: String(doc._id),
    source: "Attractions",
    name: doc.name,
    location: {
      latitude: doc.lat,
      longitude: doc.lng,
    },
    registrant: doc.registrant,
    notes: doc.notes,
    tags: doc.tags,
  };
}

function normalizeGooglePlace(data, dataId) {
  return {
    id: dataId,
    source: "google_places",
    name: data.displayName?.text ?? data.name,
    location: data.location ?? null,
    address: data.formattedAddress ?? null,
    rating,
    userRatingCount,
    primaryType,
    regularOpeningHours,
    internationalPhoneNumber,
    websiteUri,
    photos,
    reviews,
    editorialSummary,
  };
}

// Desc: Post nearby places with filtering
// Route Post /api/attractions/nearby
// Access Public
const postNearbyPlaces = async (req, res) => {
  const apiKey = appConfig.mapsApiKey;
  const {
    latitude,
    longitude,
    includedTypes,
    radius = 3000,
    maxResultCount = 15,
  } = req.body;
  if (latitude === undefined || longitude === undefined) {
    throw new ApiError(400, "Latitude and longitude are required");
  }
  const payload = {
    includedTypes:
      includedTypes && includedTypes.length ? includedTypes : ["food"],
    maxResultCount: Math.min(maxResultCount, 20),
    locationRestriction: {
      circle: {
        center: {
          latitude: Number(latitude),
          longitude: Number(longitude),
        },
        radius: Math.min(Number(radius), 50000),
      },
    },
  };
  const response = await fetch(
    "https://places.googleapis.com/v1/places:searchNearby",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.primaryType,places.types,places.regularOpeningHours,places.photos",
        ...(typeof SOLUTION_ID !== "undefined" && {
          "X-Goog-Maps-Solution-ID": SOLUTION_ID,
        }),
      },
      body: JSON.stringify(payload),
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.error?.message || "Error fetching the nearby map",
    );
  }
  return res
    .status(200)
    .json(
      new ApiResponse(200, { data }, "The nearby map fetched successfully"),
    );
};

// Desc: Post searching places with filtering, radius and sorting
// Route POST /api/attractions/search?textquery=cafe&pagesize=15
// Access Public
const searchPlaces = async (req, res) => {
  const apiKey = appConfig.mapsApiKey;
  const { textQuery, locationBias, pageSize = 15 } = req.body;
  if (!textQuery || typeof textQuery !== "string") {
    throw new ApiError(400, "The textQuery is required");
  }
  const payload = {
    textQuery,
    pageSize: Math.min(pageSize, 20),
  };
  if (locationBias && locationBias.center) {
    payload.locationBias = {
      circle: {
        center: {
          latitude: locationBias.center.latitude,
          longitude: locationBias.center.longitude,
        },
        radius: locationBias.radius ?? 3000,
      },
    };
  }
  const response = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.primaryType,places.types,places.regularOpeningHours,places.photos",
        ...(typeof SOLUTION_ID !== "undefined" && {
          "X-Goog-Maps-Solution-ID": SOLUTION_ID,
        }),
      },
      body: JSON.stringify(payload),
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.error?.message || "Error search spots",
    );
  }
  return res
    .status(200)
    .json(new ApiResponse(200, { data }, "The searched spots successfully"));
};

// Desc: Get a spots(place/attraction) detail by ID
// @route GET api/attractions/:dataId
// @Access Public
const getSpotByDataId = async (req, res) => {
  const { dataId } = req.params;
  if (!dataId || typeof dataId !== "string") {
    throw new ApiError(400, "A valid dataId parameter is required");
  }

  // 1. Check the attraction database first
  // Guard ObjectId casts if attraction DB uses MongoDB ObjectIds
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(dataId);
  if (isValidObjectId) {
    const doc = await Attraction.findById(dataId);
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          normalizeAttraction(doc),
          "Spot loaded from the Attraction DB",
        ),
      );
  }
  // Optional: also check a custom/external ID field in your DB before calling Google
  const matchedByExternalId = await Attraction.findOne({ externalId: dataId });
  if (matchedByExternalId) {
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          normalizeAttraction(matchedByExternalId),
          "Spot loaded from the Attraction DB",
        ),
      );
  }

  // 2.Fallback to Google Places API (Places API v1 Place Details)
  const apiKey = appConfig.mapsApiKey;
  const url = `https;//places.googleapis.com/v1/places/${encodeURIComponent(dataId)}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "id,displayName,formattedAddress,location,rating,userRatingCount,primaryType,regularOpeningHours,internationalPhoneNumber,websiteUri,photos,reviews,editorialSummary",
    },
  });
  if (response.status === 404) {
    throw new ApiError(
      404,
      "Spot not found in Attraction database or Google Places",
    );
  }
  const googleData = await response.json();
  if (!response.ok) {
    const errorBody = await response.text();
    throw new ApiError(502, `Google Places lookup failed: ${errorBody}`);
  }
  return res
    .status(200)
    .json(
      new ApiResponse200(),
      normalizeGooglePlace(googleData, dataId),
      "Spot loaded from Google Place",
    );
};

// Desc: Get all attractions
// Route GET /api/attractions?query=cafe&userId=6b07da1b6d9ca5460d6811f1'&sortBy=views&sortType=desc&page=1&limit=15
// Access Public
const getAttractions = async (req, res) => {
  const { query, userId, sortBy, sortType, page = 1, limit = 15 } = req.query;
  let pipeline = [];
  if (userId) {
    pipeline.push({
      $match: { registrant: new mongoose.Types.ObjectId(userId) },
    });
  }
  if (query) {
    pipeline.push({
      $match: {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { notes: { $regex: query, $options: "i" } },
          { tags: { $in: [new RegExp(query, "i")] } },
        ],
      },
    });
  }
  pipeline.push({ $match: { isPublic: true } });
  pipeline.push(
    {
      $lookup: {
        from: "users",
        localField: "registrant",
        foreignField: "_id",
        as: "registrant",
        pipeline: [{ $project: { username: 1, avatar: 1 } }],
      },
    },
    {
      $addFields: {
        registrant: { $first: "$registrant" },
      },
    },
  );
  if (sortBy && sortType) {
    pipeline.push({ $sort: { [sortBy]: sortType === "asc" ? 1 : -1 } });
  } else {
    pipeline.push({ $sort: { createdAt: -1 } });
  }
  const totalResults = await Attraction.countDocuments(
    pipeline.length > 0 ? pipeline[0].$match : {},
  );
  pipeline.push(
    { $skip: (Number(page) - 1) * Number(limit) },
    { $limit: Number(limit) },
  );
  const attractions = await Attraction.aggregate(pipeline);
  // const docs = await Attraction.find({}).sort({ createdAt: -1 }).lean();
  // const attractions = docs.map((doc) => ({
  //   ...doc,
  //   id: doc._id.toString(),
  // }));
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        attractions,
        totalResults,
        currentPage: Number(page),
        totalPages: Math.ceil(totalResults / Number(limit)),
      },
      "Attractions fetched successfully",
    ),
  );
};

// Desc: Add a new attraction
// Route POST /api/attractions
// Access Private
const createAttraction = async (req, res) => {
  const { name, notes, lat, lng, tags, color } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, "Name is required");
  }
  if (lat === undefined || lat === null || lng === undefined || lng === null) {
    throw new ApiError(400, "Latitude and Longitude are required.");
  }
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
    throw new ApiError(400, "Latitude and Longitude must be valid numbers.");
  }
  const attraction = await Attraction.create({
    name: name.trim() || "自訂圖釘",
    registrant: req.user._id,
    notes: notes || "",
    lat: parsedLat,
    lng: parsedLng,
    tags: tags || "custom",
    color: color || "#3b82f6",
  });
  return res
    .status(201)
    .json(
      new ApiResponse(201, { attraction }, "Attraction created successfully"),
    );
};

// Desc: Update a attraction details
// Route PATCH /api/attractions/:attractionId
// Access Private
const updateAttraction = async (req, res) => {
  const { attractionId } = req.params;
  const { name, notes, tags, color } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, "Name is required");
  }
  const attraction = await Attraction.findOne({
    _id: attractionId,
    registrant: req.user._id,
  });
  if (!attraction) {
    throw new ApiError(
      400,
      "Attraction not found or you don't have permission",
    );
  }
  const updateAttraction = await Attraction.findByIdAndUpdate(
    attractionId,
    {
      $set: {
        name: name || attraction.name,
        notes: notes || attraction.notes,
        tags: tags || attraction.tags,
        color: color || attraction.color,
      },
    },
    { returnDocument: "after" },
  ).populate("registrant", "username avatar");
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { updateAttraction },
        "Attraction updated successfully",
      ),
    );
};

// Desc: Delete a attraction
// Route DELETE /api/attractions/:attractionId
// Access Private
const deleteAttraction = async (req, res) => {
  const { attractionId } = req.params;
  if (!attractionId) {
    throw new ApiError(400, "Attraction is required");
  }
  const attraction = await Attraction.findOne({
    _id: attractionId,
    registrant: req.user._id,
  });
  if (!attraction) {
    throw new ApiError(
      400,
      "Attraction not found or you don't have permission",
    );
  }
  await Attraction.findByIdAndDelete(attractionId);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Attraction delete successfully"));
};

export {
  postNearbyPlaces,
  searchPlaces,
  getSpotByDataId,
  getAttractions,
  createAttraction,
  updateAttraction,
  deleteAttraction,
};
