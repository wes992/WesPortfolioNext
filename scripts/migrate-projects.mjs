import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  updateDoc,
} from "firebase/firestore";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const index = line.indexOf("=");
      return [
        line.slice(0, index),
        line.slice(index + 1).replace(/^"|"$/g, ""),
      ];
    })
);

const app = initializeApp({
  apiKey: env.API_KEY,
  authDomain: env.AUTH_DOMAIN,
  databaseURL: env.DB_URL,
  projectId: "wesportfolio",
  storageBucket: "wesportfolio.appspot.com",
  messagingSenderId: "517223166632",
  appId: env.APP_ID,
});

const db = getFirestore(app, env.NEXT_PUBLIC_DB_NAME);
const write = process.argv.includes("--write");

const patchFor = (data) => {
  const patch = {};

  if (!data.title && data.name) patch.title = data.name;
  if (typeof data.category !== "string") patch.category = "";
  if (typeof data.role !== "string") patch.role = "";
  if (typeof data.featured !== "boolean") patch.featured = false;
  if (typeof data.description !== "string") patch.description = "";
  if (!Array.isArray(data.technologies)) patch.technologies = [];
  if (!Array.isArray(data.contributions)) patch.contributions = [];
  if (!Array.isArray(data.images)) {
    patch.images = data.details ? [data.details] : [];
  }

  return patch;
};

const projects = await getDocs(collection(db, "projects"));

for (const project of projects.docs) {
  const patch = patchFor(project.data());
  const fields = Object.keys(patch);

  if (fields.length === 0) {
    console.log(`${project.id}: already migrated`);
    continue;
  }

  console.log(`${project.id}: ${write ? "writing" : "would add"} ${fields.join(", ")}`);

  if (write) {
    await updateDoc(doc(db, "projects", project.id), patch);
  }
}

if (!write) {
  console.log("\nDry run only. Re-run with --write to update Firestore.");
}

process.exit(0);
