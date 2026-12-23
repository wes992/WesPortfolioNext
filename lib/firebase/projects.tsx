import { db } from "./index";
import {
  collection,
  DocumentData,
  DocumentReference,
  getDoc,
  getDocs,
} from "firebase/firestore";

const projectsCollection = collection(db, "projects");

export type ProjectImage = {
  src: string;
  alt: string;
};

export type ProjectHighlight = {
  impact: string;
  value: string;
};

export type ProjectOverview = {
  title: string;
  steps: string[];
  highlights: ProjectHighlight[];
};

export type ProjectContribution = {
  title: string;
  value: string;
};

export type Project = {
  id: string;
  title: string;
  category: string;
  role: string;
  featured: boolean;
  show: boolean;
  sort: number;
  technologies: string[];
  contributions: ProjectContribution[];
  overview: ProjectOverview;
  description: string;
  images: ProjectImage[];
  url: string;
};

const isDocumentReference = (value: unknown): value is DocumentReference =>
  typeof value === "object" &&
  value !== null &&
  "path" in value &&
  typeof value.path === "string" &&
  "firestore" in value;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

const strings = (value: unknown) =>
  Array.isArray(value) ? value.flatMap((item) => (text(item) ? [text(item)] : [])) : [];

const contributionsFrom = (value: unknown): ProjectContribution[] => {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null) return [];

    const data = item as DocumentData;
    const title = text(data.title);
    const body = text(data.value);
    return body ? [{ title, value: body }] : [];
  });
};

const highlightsFrom = (value: unknown): ProjectHighlight[] => {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null) return [];

    const data = item as DocumentData;
    const impact = text(data.impact);
    const label = text(data.value) || text(data.title);
    return impact || label ? [{ impact, value: label }] : [];
  });
};

const overviewFrom = (value: unknown): ProjectOverview => {
  if (typeof value !== "object" || value === null) {
    return { title: "", steps: [], highlights: [] };
  }

  const data = value as DocumentData;
  return {
    title: text(data.title),
    steps: strings(data.steps),
    highlights: highlightsFrom(data.highlights),
  };
};

const imageFromFields = (data: DocumentData | undefined): ProjectImage | undefined => {
  if (!data) return;

  const src = data.base64 || data.src || data.url;
  if (typeof src !== "string" || src.trim() === "") return;

  const alt = data.altText || data.alt || data.name || "";
  return { src, alt: typeof alt === "string" ? alt : "" };
};

const resolveImage = async (value: unknown) => {
  if (typeof value === "string" && value.trim() !== "") {
    return { src: value, alt: "" };
  }

  if (isDocumentReference(value)) {
    const snapshot = await getDoc(value);
    return imageFromFields(snapshot.data());
  }

  if (typeof value === "object" && value !== null) {
    return imageFromFields(value as DocumentData);
  }
};

const resolveImages = async (data: DocumentData) => {
  const listed = Array.isArray(data.images) ? data.images : [];
  const resolved = await Promise.all(listed.map((image) => resolveImage(image)));
  const images = resolved.filter((image): image is ProjectImage => !!image);
  if (images.length > 0) return images;

  const legacy = await resolveImage(data.details);
  return legacy ? [legacy] : [];
};

const toProject = async (
  id: string,
  data: DocumentData
): Promise<Project> => ({
  id,
  title: data.title || data.name || "",
  category: data.category || "",
  role: data.role || "",
  featured: data.featured === true,
  show: typeof data.show === "boolean" ? data.show : true,
  sort: typeof data.sort === "number" ? data.sort : 0,
  technologies: strings(data.technologies),
  contributions: contributionsFrom(data.contributions),
  overview: overviewFrom(data.overview ?? data.summary),
  description: typeof data.description === "string" ? data.description : "",
  images: await resolveImages(data),
  url: data.url || "",
});

export const selectFeaturedProject = (projects: Project[]) => {
  const visible = projects.filter((project) => project.show);
  const flagged = visible
    .filter((project) => project.featured)
    .sort((a, b) => a.sort - b.sort);

  if (flagged.length > 0) return flagged[0];

  return {} as Project;
};

export const getProjects = async () => {
  try {
    const snapshot = await getDocs(projectsCollection);
    const settled = await Promise.allSettled(
      snapshot.docs.map((projectDoc) =>
        toProject(projectDoc.id, projectDoc.data())
      )
    );

    return settled
      .flatMap((result) => (result.status === "fulfilled" ? [result.value] : []))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
  } catch (e) {
    console.error("Error retrieving projects: ", e);
  }
};
