import mongoose from "mongoose";

const { Schema } = mongoose;

const IntelItemSchema = new Schema(
  {
    source_type: {
      type: String,
      enum: ["OSINT", "HUMINT", "IMINT"],
      required: true,
      index: true,
    },
    timestamp: { type: Date, required: true, index: true },

    location: {
      type: { type: String, enum: ["Point"], required: true, default: "Point" },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
        validate: {
          validator: (arr) =>
            Array.isArray(arr) &&
            arr.length === 2 &&
            Number.isFinite(arr[0]) &&
            Number.isFinite(arr[1]),
        },
      },
    },

    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },

    metadata: { type: Schema.Types.Mixed, default: {} },

    // One of:
    // - public http(s) URL
    // - /uploads/<filename> (local)
    // - s3://<bucket>/<key> (resolved to pre-signed URL on read)
    image_url: { type: String },
  },
  { timestamps: true }
);

IntelItemSchema.index({ location: "2dsphere" });

export const IntelItem =
  mongoose.models.IntelItem ?? mongoose.model("IntelItem", IntelItemSchema);

