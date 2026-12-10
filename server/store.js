import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(here, "data");
const stateFile = path.join(dataDirectory, "state.json");
const seedFile = path.join(dataDirectory, "seed.json");

const stateSchema = new mongoose.Schema(
  { _id: String, data: mongoose.Schema.Types.Mixed },
  { versionKey: false, collection: "growth_app_state" }
);
const StateModel = mongoose.models.GrowthAppState || mongoose.model("GrowthAppState", stateSchema);

let storageMode = "json";

async function loadSeed() {
  return JSON.parse(await fs.readFile(seedFile, "utf8"));
}

export async function initializeStore() {
  await fs.mkdir(dataDirectory, { recursive: true });
  if (!process.env.MONGODB_URI) {
    if (!(await fileExists(stateFile))) {
      await fs.writeFile(stateFile, JSON.stringify(await loadSeed(), null, 2));
    }
    return { mode: storageMode };
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
    const existing = await StateModel.findById("primary").lean();
    if (!existing) {
      await StateModel.create({ _id: "primary", data: await loadSeed() });
    }
    storageMode = "mongodb";
  } catch (error) {
    storageMode = "json";
    console.error(`MongoDB unavailable; using persistent JSON storage: ${error.message}`);
    if (!(await fileExists(stateFile))) {
      await fs.writeFile(stateFile, JSON.stringify(await loadSeed(), null, 2));
    }
  }
  return { mode: storageMode };
}

export function getStorageMode() {
  return storageMode;
}

export async function readState() {
  if (storageMode === "mongodb" && mongoose.connection.readyState === 1) {
    const record = await StateModel.findById("primary").lean();
    if (!record?.data) throw new Error("Growth app state is missing in MongoDB.");
    return record.data;
  }
  return JSON.parse(await fs.readFile(stateFile, "utf8"));
}

export async function writeState(state) {
  if (storageMode === "mongodb" && mongoose.connection.readyState === 1) {
    await StateModel.findByIdAndUpdate(
      "primary",
      { $set: { data: state } },
      { upsert: true, runValidators: true }
    );
    return state;
  }
  await fs.writeFile(stateFile, JSON.stringify(state, null, 2));
  return state;
}

async function fileExists(file) {
  try {
    await fs.access(file);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}
