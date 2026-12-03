import readline from "node:readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import "../config/env.js";
import { connectDB } from "../config/db.js";
import User from "../models/userModel.js";

function promptSecret(label) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    return Promise.reject(
      new Error("Run admin setup in an interactive terminal.")
    );
  }

  return new Promise((resolve, reject) => {
    readline.emitKeypressEvents(process.stdin);
    const wasRaw = process.stdin.isRaw;
    let value = "";
    process.stdout.write(label);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    const cleanup = () => {
      process.stdin.removeListener("keypress", onKeypress);
      process.stdin.setRawMode(wasRaw);
      process.stdout.write("\n");
    };

    const onKeypress = (character, key = {}) => {
      if (key.ctrl && key.name === "c") {
        cleanup();
        reject(new Error("Admin setup cancelled."));
        return;
      }
      if (key.name === "return" || key.name === "enter") {
        cleanup();
        resolve(value);
        return;
      }
      if (key.name === "backspace") {
        if (value) {
          value = value.slice(0, -1);
          process.stdout.write("\b \b");
        }
        return;
      }
      if (typeof character === "string" && character.length === 1 && character >= " ") {
        value += character;
        process.stdout.write("*");
      }
    };

    process.stdin.on("keypress", onKeypress);
  });
}

async function setupAdmin() {
  const email = String(
    process.env.ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL || ""
  )
    .trim()
    .toLowerCase();
  if (!email) {
    throw new Error("Set ADMIN_EMAIL or SUPER_ADMIN_EMAIL in backend/.env before running setup.");
  }

  const password = await promptSecret("New admin password (12-72 bytes): ");
  if (Buffer.byteLength(password, "utf8") < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Admin password must be between 12 and 72 bytes.");
  }
  const confirmation = await promptSecret("Confirm admin password: ");
  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  await connectDB();
  const current = await User.findOne({ email }).select("name").lean();
  const passwordHash = await bcrypt.hash(password, 12);
  const accountData = {
    email,
    name: current?.name || "Administrator",
    passwordHash,
    role: "admin",
  };
  if (current) {
    await User.findOneAndUpdate(
      { email },
      { $set: accountData, $inc: { tokenVersion: 1 } },
      { new: true, runValidators: true }
    );
  } else {
    await User.create(accountData);
  }
  console.log("Admin account is ready. Sign in with ADMIN_EMAIL and your new password.");
}

setupAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.stdin.isTTY && typeof process.stdin.setRawMode === "function") {
      process.stdin.setRawMode(false);
    }
    if (process.stdin.isTTY) process.stdin.pause();
    try {
      await mongoose.disconnect();
    } catch (error) {
      console.error("Could not close database connection:", error.message);
      process.exitCode = 1;
    }
  });
