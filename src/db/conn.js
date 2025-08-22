import mongoose from 'mongoose';
import { env } from '../../env.config.mjs'
async function connectToDatabase() {
    console.log("📡 Attempting to connect to MongoDB...");

    try {
        await mongoose.connect(env.DB_URL);
        console.log("✅ Connected to MongoDB successfully!");
    } catch (err) {
        console.error("❌ Failed to connect to MongoDB:", err);
    }
}

connectToDatabase();
