import { initializeApp, getApps } from "firebase/app";
import { addDoc, collection, getFirestore, onSnapshot, query, serverTimestamp, where } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
};

const requiredFirebaseConfig = [
  ["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
  ["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
  ["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
];
const missingFirebaseConfig = requiredFirebaseConfig
  .filter(([, value]) => !value.trim() || value.trim().toLowerCase().startsWith("replace-with-"))
  .map(([name]) => name);

export const firebaseEnabled = missingFirebaseConfig.length === 0;

const firebaseApp = firebaseEnabled
  ? (getApps().find((app) => app.name === "[DEFAULT]") ?? initializeApp(firebaseConfig))
  : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const publicSubmissionCollections = new Set(["communityApplications", "contactMessages", "studentReviews"]);

export async function savePublicSubmission(collectionName, payload) {
  if (!publicSubmissionCollections.has(collectionName)) {
    throw new Error(`Unsupported public submission collection: ${collectionName}`);
  }
  if (!db) {
    throw new Error(`Firestore is not configured. Set ${missingFirebaseConfig.join(", ")} before submitting.`);
  }
  const record = { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  const created = await addDoc(collection(db, collectionName), record);
  return { ...record, id: created.id };
}

function toDateValue(value) {
  if (!value) return "";
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value === "string" || typeof value === "number") return new Date(value);
  return value;
}

export function watchCollection(collectionName, onData, onError) {
  if (!db) {
    onError(new Error(`Firestore is not configured. Set ${missingFirebaseConfig.join(", ")} before loading public content.`));
    return () => undefined;
  }

  const source = collectionName === "studentReviews"
    ? query(collection(db, collectionName), where("status", "in", ["approved", "Approved"]))
    : collection(db, collectionName);
  return onSnapshot(source, (snapshot) => {
    const records = snapshot.docs.map((document) => ({ ...document.data(), id: document.id }));
    onData(records.sort((left, right) => {
      const leftDate = toDateValue(left.createdAt ?? left.submittedAt);
      const rightDate = toDateValue(right.createdAt ?? right.submittedAt);
      return (rightDate instanceof Date ? rightDate.getTime() : 0) - (leftDate instanceof Date ? leftDate.getTime() : 0);
    }));
  }, onError);
}
