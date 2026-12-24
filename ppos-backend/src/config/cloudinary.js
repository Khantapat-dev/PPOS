import { v2 as cloudinary } from "cloudinary";

import { HttpError } from "../lib/http.js";

const getCloudinary = () => {
  if (!process.env.CLOUDINARY_URL) {
    throw new HttpError(503, "Image storage is not configured");
  }

  cloudinary.config({
    secure: true,
  });

  return cloudinary;
};

export { getCloudinary };
