import multer from "multer";
import path from "path";
import fs from "fs";
import ApiError from "../utils/ApiError";

//Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "_" + uniqueSuffix + ext);
  },
});
// File filter
const fileFilter = (req, res, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Onmy images are allowed"));
  }
};

// Export multer Middleware
export const upload = multer({
  storage,
  fileFilter,
  limit: { fileSize: 100 * 1024 * 1024 },
});
