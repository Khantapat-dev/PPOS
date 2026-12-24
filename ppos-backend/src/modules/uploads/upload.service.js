import { randomUUID } from "node:crypto";

import sharp from "sharp";

import { getCloudinary } from "../../config/cloudinary.js";

import { HttpError } from "../../lib/http.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const MAX_INPUT_PIXELS = 16_000_000;

const ALLOWED_FORMATS = ["jpeg", "png", "webp"];

const hasImageSignature = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  const isJPEG = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

  const isPNG = buffer
    .subarray(0, 8)
    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

  const isWebP =
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  return isJPEG || isPNG || isWebP;
};

// Validate and optimize image
const prepareProductImage = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || !buffer.length) {
    throw new HttpError(400, "Image file is required");
  }

  if (buffer.length > MAX_FILE_SIZE) {
    throw new HttpError(413, "Image must not exceed 5 MB");
  }

  if (!hasImageSignature(buffer)) {
    throw new HttpError(415, "Unsupported image format");
  }

  try {
    const image = sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
    });

    const metadata = await image.metadata();

    if (
      !ALLOWED_FORMATS.includes(metadata.format) ||
      (metadata.pages ?? 1) > 1
    ) {
      throw new HttpError(415, "Unsupported image format");
    }

    return await image
      .rotate()
      .resize({
        width: 1200,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 82,
      })
      .toBuffer();
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(400, "Invalid image file");
  }
};

// Upload to Cloudinary
const uploadProductImage = async (merchantId, buffer) => {
  const cloudinary = getCloudinary();

  const optimizedImage = await prepareProductImage(buffer);

  const publicId = `ppos/products/${merchantId}/${randomUUID()}`;

  try {
    return await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: "image",
          public_id: publicId,
          overwrite: false,
          timeout: 30000,
        },
        (error, result) => {
          if (error || !result?.secure_url) {
            reject(new HttpError(502, "Unable to upload image"));
            return;
          }

          resolve({
            image: result.secure_url,
          });
        },
      );

      stream.on("error", () => {
        reject(new HttpError(502, "Unable to upload image"));
      });

      stream.end(optimizedImage);
    });
  } catch {
    throw new HttpError(502, "Unable to upload image");
  }
};

export { MAX_FILE_SIZE, prepareProductImage, uploadProductImage };
