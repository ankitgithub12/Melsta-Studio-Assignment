import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { connectToDatabase } from "./mongodb";
import Url from "@/models/Url";
import Click from "@/models/Click";

const DB_FILE = path.join(process.cwd(), "db.json");

export interface UrlDoc {
  id: string;
  _id: any;
  originalUrl: string;
  shortCode: string;
  title: string;
  createdAt: Date | string;
}

export interface ClickDoc {
  id: string;
  _id: any;
  urlId: string;
  timestamp: Date | string;
  userAgent?: string;
  referer?: string;
  ip?: string;
}

interface JsonDbSchema {
  urls: any[];
  clicks: any[];
}

// Global cached database connection state
let useMongo = false;
let dbChecked = false;

async function checkDbConnection(): Promise<boolean> {
  if (dbChecked) return useMongo;
  
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn("MONGODB_URI not found. Falling back to local JSON database.");
    useMongo = false;
    dbChecked = true;
    return false;
  }

  try {
    // Attempt connection with 3-second timeout
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log("Connected to MongoDB successfully!");
    useMongo = true;
  } catch (err: any) {
    console.warn(`MongoDB connection failed: ${err.message}. Falling back to local JSON database.`);
    useMongo = false;
  }
  
  dbChecked = true;
  return useMongo;
}

// JSON DB implementation helpers
function readJsonDb(): JsonDbSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify({ urls: [], clicks: [] }, null, 2));
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (e) {
    return { urls: [], clicks: [] };
  }
}

function writeJsonDb(data: JsonDbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Failed to write to JSON database:", e);
  }
}

export const db = {
  async findUrlByShortCode(shortCode: string): Promise<UrlDoc | null> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      const doc = await Url.findOne({ shortCode });
      if (!doc) return null;
      return {
        id: doc._id.toString(),
        _id: doc._id,
        originalUrl: doc.originalUrl,
        shortCode: doc.shortCode,
        title: doc.title || "",
        createdAt: doc.createdAt,
      };
    } else {
      const store = readJsonDb();
      const doc = store.urls.find((u) => u.shortCode === shortCode);
      if (!doc) return null;
      return {
        id: doc.id,
        _id: doc.id,
        originalUrl: doc.originalUrl,
        shortCode: doc.shortCode,
        title: doc.title || "",
        createdAt: doc.createdAt,
      };
    }
  },

  async createUrl(data: { originalUrl: string; shortCode: string; title: string }): Promise<UrlDoc> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      const doc = await Url.create(data);
      return {
        id: doc._id.toString(),
        _id: doc._id,
        originalUrl: doc.originalUrl,
        shortCode: doc.shortCode,
        title: doc.title || "",
        createdAt: doc.createdAt,
      };
    } else {
      const store = readJsonDb();
      const id = Math.random().toString(36).substring(2, 11);
      const newUrl = {
        id,
        originalUrl: data.originalUrl,
        shortCode: data.shortCode,
        title: data.title,
        createdAt: new Date().toISOString(),
      };
      store.urls.push(newUrl);
      writeJsonDb(store);
      return {
        id: newUrl.id,
        _id: newUrl.id,
        originalUrl: newUrl.originalUrl,
        shortCode: newUrl.shortCode,
        title: newUrl.title,
        createdAt: newUrl.createdAt,
      };
    }
  },

  async findUrlById(id: string): Promise<UrlDoc | null> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const doc = await Url.findById(id);
      if (!doc) return null;
      return {
        id: doc._id.toString(),
        _id: doc._id,
        originalUrl: doc.originalUrl,
        shortCode: doc.shortCode,
        title: doc.title || "",
        createdAt: doc.createdAt,
      };
    } else {
      const store = readJsonDb();
      const doc = store.urls.find((u) => u.id === id);
      if (!doc) return null;
      return {
        id: doc.id,
        _id: doc.id,
        originalUrl: doc.originalUrl,
        shortCode: doc.shortCode,
        title: doc.title || "",
        createdAt: doc.createdAt,
      };
    }
  },

  async createClick(data: {
    urlId: string;
    userAgent?: string;
    referer?: string;
    ip?: string;
    timestamp?: Date;
  }): Promise<ClickDoc> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      const doc = await Click.create({
        urlId: new mongoose.Types.ObjectId(data.urlId),
        userAgent: data.userAgent,
        referer: data.referer,
        ip: data.ip,
        timestamp: data.timestamp || new Date(),
      });
      return {
        id: doc._id.toString(),
        _id: doc._id,
        urlId: doc.urlId.toString(),
        timestamp: doc.timestamp,
        userAgent: doc.userAgent,
        referer: doc.referer,
        ip: doc.ip,
      };
    } else {
      const store = readJsonDb();
      const id = Math.random().toString(36).substring(2, 11);
      const newClick = {
        id,
        urlId: data.urlId,
        timestamp: (data.timestamp || new Date()).toISOString(),
        userAgent: data.userAgent,
        referer: data.referer,
        ip: data.ip,
      };
      store.clicks.push(newClick);
      writeJsonDb(store);
      return {
        id: newClick.id,
        _id: newClick.id,
        urlId: newClick.urlId,
        timestamp: newClick.timestamp,
        userAgent: newClick.userAgent,
        referer: newClick.referer,
        ip: newClick.ip,
      };
    }
  },

  async findClicksByUrlId(urlId: string): Promise<ClickDoc[]> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      if (!mongoose.Types.ObjectId.isValid(urlId)) return [];
      const clicks = await Click.find({ urlId: new mongoose.Types.ObjectId(urlId) }).sort({ timestamp: -1 });
      return clicks.map((doc) => ({
        id: doc._id.toString(),
        _id: doc._id,
        urlId: doc.urlId.toString(),
        timestamp: doc.timestamp,
        userAgent: doc.userAgent,
        referer: doc.referer,
        ip: doc.ip,
      }));
    } else {
      const store = readJsonDb();
      return store.clicks
        .filter((c) => c.urlId === urlId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .map((c) => ({
          id: c.id,
          _id: c.id,
          urlId: c.urlId,
          timestamp: c.timestamp,
          userAgent: c.userAgent,
          referer: c.referer,
          ip: c.ip,
        }));
    }
  },

  async getUrlsWithClickCounts(): Promise<any[]> {
    const isMongo = await checkDbConnection();
    if (isMongo) {
      const urls = await Url.aggregate([
        {
          $lookup: {
            from: "clicks",
            localField: "_id",
            foreignField: "urlId",
            as: "clicks",
          },
        },
        {
          $project: {
            originalUrl: 1,
            shortCode: 1,
            title: 1,
            createdAt: 1,
            clicksCount: { $size: "$clicks" },
          },
        },
        {
          $sort: { createdAt: -1 },
        },
      ]);
      return urls;
    } else {
      const store = readJsonDb();
      return store.urls
        .map((url) => {
          const clicks = store.clicks.filter((c) => c.urlId === url.id);
          return {
            _id: url.id,
            originalUrl: url.originalUrl,
            shortCode: url.shortCode,
            title: url.title || url.originalUrl,
            clicksCount: clicks.length,
            createdAt: url.createdAt,
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },
};
