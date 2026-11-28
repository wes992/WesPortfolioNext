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

export type Project = {
  id: string;
  title: string;
  category: string;
  role: string;
  featured: boolean;
  show: boolean;
  sort: number;
  technologies: string[];
  contributions: string[];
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

const strings = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "")
    : [];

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
  contributions: strings(data.contributions),
  description: typeof data.description === "string" ? data.description : "",
  images: await resolveImages(data),
  url: data.url || "",
});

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
