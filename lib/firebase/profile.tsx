import { collection, DocumentData, getDocs } from "firebase/firestore";
import { db } from "./index";

const profileCollection = collection(db, "profile");

export type Profile = {
  name: string;
  headline: string;
  introduction: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  resumeUrl: string;
  lastUpdated: string;
};

const toProfile = (data: DocumentData): Profile => ({
  name: data.name ?? "",
  headline: data.headline ?? "",
  introduction: data.introduction ?? "",
  location: data.location ?? "",
  linkedin: data.linkedin ?? "",
  github: data.github ?? "",
  website: data.website ?? "",
  resumeUrl: data.resumeUrl ?? "",
  lastUpdated: data.lastUpdated ?? "",
});

export const getProfile = async () => {
  try {
    const snapshot = await getDocs(profileCollection);
    const profileDoc = snapshot.docs[0];
    if (!profileDoc) return;

    return toProfile(profileDoc.data());
  } catch (e) {
    console.error("Error retrieving profile: ", e);
  }
};
