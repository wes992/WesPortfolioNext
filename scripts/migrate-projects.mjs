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

const text = (value) => (typeof value === "string" ? value.trim() : "");

const stringList = (value) =>
  Array.isArray(value) ? value.flatMap((item) => (text(item) ? [text(item)] : [])) : [];

const contributionFrom = (item) => {
  if (typeof item === "string") {
    const value = item.trim();
    return value ? { title: "", value } : null;
  }

  if (!item || typeof item !== "object") return null;

  const title = text(item.title);
  const value = text(item.value);
  return value ? { title, value } : null;
};

const highlightFrom = (item) => {
  if (!item || typeof item !== "object") return null;

  const impact = text(item.impact);
  const value = text(item.value);
  return impact || value ? { impact, value } : null;
};

const overviewFrom = (value) => {
  const data = value && typeof value === "object" ? value : {};

  return {
    title: text(data.title),
    steps: stringList(data.steps),
    highlights: Array.isArray(data.highlights)
      ? data.highlights.flatMap((item) => {
          const highlight = highlightFrom(item);
          return highlight ? [highlight] : [];
        })
      : [],
  };
};

const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stable(value[key])])
    );
  }
  return value;
};

const same = (left, right) =>
  JSON.stringify(stable(left)) === JSON.stringify(stable(right));

const patchFor = (data) => {
  const patch = {};
  const title = text(data.title) || text(data.name);

  if (data.title !== title) patch.title = title;
  if (typeof data.category !== "string") patch.category = "";
  if (typeof data.role !== "string") patch.role = "";
  if (typeof data.description !== "string") patch.description = "";
  if (typeof data.url !== "string") patch.url = "";
  if (typeof data.featured !== "boolean") patch.featured = false;
  if (typeof data.show !== "boolean") patch.show = true;
  if (typeof data.sort !== "number") patch.sort = 0;

  const technologies = stringList(data.technologies);
  if (!same(data.technologies, technologies)) patch.technologies = technologies;

  const contributions = Array.isArray(data.contributions)
    ? data.contributions.flatMap((item) => {
        const contribution = contributionFrom(item);
        return contribution ? [contribution] : [];
      })
    : [];
  if (!same(data.contributions, contributions)) patch.contributions = contributions;

  const overview = overviewFrom(data.overview);
  if (!same(data.overview, overview)) patch.overview = overview;

  if (!Array.isArray(data.images)) {
    patch.images = data.details ? [data.details] : [];
  }

  return patch;
};

const projects = await getDocs(collection(db, "projects"));

for (const project of projects.docs) {
  const data = project.data();
  const patch = patchFor(data);
  const fields = Object.keys(patch);
  const label = data.title || data.name || project.id;

  if (fields.length === 0) {
    console.log(`${label}: already matches`);
    continue;
  }

  console.log(`${label}: ${write ? "writing" : "would update"} ${fields.join(", ")}`);

  if (patch.contributions) {
    const filled = patch.contributions.filter((item) => item.title).length;
    console.log(
      `  contributions: ${patch.contributions.length} items, ${filled} with a title`
    );
  }

  if (patch.overview) {
    console.log(
      `  overview: title ${patch.overview.title ? "kept" : "empty"}, ${patch.overview.steps.length} steps, ${patch.overview.highlights.length} highlights`
    );
  }

  if (write) {
    await updateDoc(doc(db, "projects", project.id), patch);
  }
}

if (!write) {
  console.log("\nDry run only. Re-run with --write to update Firestore.");
}

process.exit(0);
