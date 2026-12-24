import { Router } from "express";

import multer from "multer";

import { PERMISSIONS as P } from "../../constants/permissions.js";

import { hasPermission, HttpError, respond } from "../../lib/http.js";

import { MAX_FILE_SIZE, uploadProductImage } from "./upload.service.js";

const uploadRoutes = Router();

// Product permissions
const requireProductWrite = (req, res, next) => {
  const canCreate = hasPermission(req.auth, P.PRODUCT_CREATE);

  const canUpdate = hasPermission(req.auth, P.PRODUCT_UPDATE);

  if (!canCreate && !canUpdate) {
    return next(new HttpError(403, "Insufficient permissions"));
  }

  next();
};

// Simple per-merchant rate limit
const buckets = new Map();

const WINDOW_MS = 10 * 60 * 1000;

const MAX_UPLOADS = 30;

const cleanupInterval = setInterval(() => {
  const now = Date.now();

  for (const [key, bucket] of buckets) {
    if (bucket.expiresAt <= now) {
      buckets.delete(key);
    }
  }
}, WINDOW_MS);

cleanupInterval.unref();

const limitUploads = (req, res, next) => {
  const key = req.auth.merchantId;

  const now = Date.now();

  let bucket = buckets.get(key);

  if (!bucket || bucket.expiresAt <= now) {
    bucket = {
      count: 0,
      expiresAt: now + WINDOW_MS,
    };

    buckets.set(key, bucket);
  }

  if (bucket.count >= MAX_UPLOADS) {
    res.set("Retry-After", String(Math.ceil((bucket.expiresAt - now) / 1000)));

    return next(new HttpError(429, "Too many upload requests"));
  }

  bucket.count += 1;

  next();
};

// Receive one image into memory
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },
}).single("image");

// Handle Multer errors
const receiveImage = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(new HttpError(413, "Image must not exceed 5 MB"));
      }
    }

    return next(new HttpError(400, "Invalid image upload"));
  });
};

// Upload endpoint
uploadRoutes.post(
  "/uploads/product-image",

  requireProductWrite,

  limitUploads,

  receiveImage,

  async (req, res) => {
    if (!req.file) {
      throw new HttpError(400, "Image file is required");
    }

    const result = await uploadProductImage(
      req.auth.merchantId,
      req.file.buffer,
    );

    respond(res, result, 201);
  },
);

export { uploadRoutes };
