import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import { addDoc, collection, getDocs, getFirestore } from "firebase/firestore";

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

const services = [
  {
    title: "Custom web applications",
    value:
      "Build an internal tool, customer portal, or SaaS product around the way your team works.",
    sort: 0,
  },
  {
    title: "Data pipelines and integrations",
    value:
      "Bring data from multiple sources into a shared model, apply business rules, and connect the systems you depend on.",
    sort: 1,
  },
  {
    title: "Application modernization",
    value:
      "Simplify a workflow, improve reliability, or make releases easier to manage.",
    sort: 2,
  },
];

const existing = await getDocs(collection(db, "services"));
const titles = new Set(
  existing.docs.map((service) => service.data().title).filter((title) => typeof title === "string")
);

for (const service of services) {
  if (titles.has(service.title)) {
    console.log(`${service.title}: already exists`);
    continue;
  }

  console.log(`${service.title}: ${write ? "creating" : "would create"}`);

  if (write) {
    await addDoc(collection(db, "services"), service);
  }
}

if (!write) {
  console.log("\nDry run only. Re-run with --write to update Firestore.");
}

process.exit(0);
