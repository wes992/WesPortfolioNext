import { collection, getDocs } from "firebase/firestore";
import { db } from "./index";

const servicesCollection = collection(db, "services");

export type Service = {
  id: string;
  title: string;
  value: string;
  sort: number;
};

export const getServices = async () => {
  try {
    const snapshot = await getDocs(servicesCollection);

    return snapshot.docs
      .map((serviceDoc) => {
        const data = serviceDoc.data();
        return {
          id: serviceDoc.id,
          title: typeof data.title === "string" ? data.title : "",
          value: typeof data.value === "string" ? data.value : "",
          sort: typeof data.sort === "number" ? data.sort : 0,
        };
      })
      .sort((a, b) => a.sort - b.sort);
  } catch (e) {
    console.error("Error retrieving services: ", e);
  }
};
