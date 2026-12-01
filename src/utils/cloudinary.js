import appConfig from "../config/appConfig";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: appConfig.cloudinary.cloudName,
  api_key: appConfig.cloudinary.apiKey,
  api_secret: appConfig.cloudinary.apiSecret,
});

const uploadToCloudinary = async (filePath, folder) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: "image",
    });
  } catch (error) {
    console.log("Error uploading to cloudinary", error);
    throw new error("Failed to upload media to cloudinary");
  }
};

const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error) {
    console.log("Error deleting from cloudinary", error);
    throw new error("Failed to delete media to cloudinary");
  }
};

export { uploadToCloudinary, deleteFromCloudinary };
