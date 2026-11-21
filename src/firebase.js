import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  getIdTokenResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { deleteObject, getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { hasAdminAccess } from "./adminAuthorization";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL ?? "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
};

const requiredFirebaseConfig = [
  ["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
  ["VITE_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
  ["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
  ["VITE_FIREBASE_DATABASE_URL", firebaseConfig.databaseURL],
  ["VITE_FIREBASE_STORAGE_BUCKET", firebaseConfig.storageBucket],
  ["VITE_FIREBASE_MESSAGING_SENDER_ID", firebaseConfig.messagingSenderId],
  ["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
];
const missingFirebaseConfig = requiredFirebaseConfig
  .filter(([, value]) => !value.trim() || value.trim().toLowerCase().startsWith("replace-with-"))
  .map(([name]) => name);

export const firebaseConfigurationError = missingFirebaseConfig.length
  ? `Firebase web configuration is incomplete. Set ${missingFirebaseConfig.join(", ")} in the project-root .env.local file for development or in the deployment environment before building. Vite embeds these values at build time; restart the dev server or rebuild after changing them.`
  : "";

export const firebaseEnabled = Boolean(
  missingFirebaseConfig.length === 0,
);

export const firebaseApp = firebaseEnabled
  ? (getApps().find((app) => app.name === "[DEFAULT]") ?? initializeApp(firebaseConfig))
  : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const database = firebaseApp ? getDatabase(firebaseApp) : null;
export const storage = firebaseApp && firebaseConfig.storageBucket ? getStorage(firebaseApp) : null;

export function watchAuthState(callback) {
  if (!auth) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInAdmin(email, password, rememberMe = true) {
  if (!auth) {
    throw new Error("Firebase is not configured. Add the VITE_FIREBASE_* environment values to enable admin authentication.");
  }

  const safeEmail = String(email ?? "").trim();
  const safePassword = String(password ?? "");

  if (!safeEmail || !safePassword) {
    throw new Error("Enter the admin email and password.");
  }

  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  const result = await signInWithEmailAndPassword(auth, safeEmail, safePassword);
  if (!(await isAuthorizedAdmin(result.user))) {
    await signOut(auth);
    throw new Error("This account does not have administrator access.");
  }
  return result;
}

export async function isAuthorizedAdmin(user) {
  if (!user) return false;
  const token = await getIdTokenResult(user, true);
  return hasAdminAccess({
    email: token.claims.email ?? user.email,
    emailVerified: token.claims.email_verified === true,
    adminClaim: token.claims.admin === true,
  });
}

export async function sendAdminPasswordReset(email) {
  if (!auth) {
    throw new Error("Firebase is not configured. Add the VITE_FIREBASE_* environment values to enable password reset.");
  }
  const safeEmail = String(email ?? "").trim();
  if (!safeEmail) throw new Error("Enter your email address to request a password reset.");
  await sendPasswordResetEmail(auth, safeEmail);
}

export async function signOutAdmin() {
  if (!auth) return;
  await signOut(auth);
}

export function toDateValue(value) {
  if (!value) return "";
  if (typeof value.toDate === "function") {
    return value.toDate();
  }
  if (typeof value === "string") return new Date(value);
  if (typeof value === "number") return new Date(value);
  return value;
}

export function formatDisplayDate(value) {
  const date = toDateValue(value);
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export async function saveDocument(collectionName, payload) {
  if (!db) {
    throw new Error("Firestore is not configured. Add the VITE_FIREBASE_* environment values.");
  }
  const record = {
    ...payload,
    createdAt: payload.createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const created = await addDoc(collection(db, collectionName), record);
  return { ...record, id: created.id };
}

export async function saveDocumentById(collectionName, id, payload) {
  if (!db) throw new Error("Firestore is not configured. Add the VITE_FIREBASE_* environment values.");
  const record = { ...payload, updatedAt: serverTimestamp() };
  await setDoc(doc(db, collectionName, id), record, { merge: true });
  return { id, ...record };
}

export async function updateDocumentStatus(collectionName, id, nextData) {
  if (!db) {
    throw new Error("Firestore is not configured. Add the VITE_FIREBASE_* environment values.");
  }
  const ref = doc(db, collectionName, id);
  await updateDoc(ref, { ...nextData, updatedAt: serverTimestamp() });
}

export async function deleteDocument(collectionName, id) {
  if (!db) throw new Error("Firestore is not configured. Add the VITE_FIREBASE_* environment values.");
  await deleteDoc(doc(db, collectionName, id));
}

export async function readCollection(collectionName) {
  if (!db) throw new Error("Firestore is not configured. Add the VITE_FIREBASE_* environment values.");
  const ref = collection(db, collectionName);
  const snapshot = await getDocs(ref);
  return snapshot.docs.map((document) => ({
    ...document.data(),
    id: document.id,
  })).sort((left, right) => {
    const leftDate = toDateValue(left.createdAt ?? left.submittedAt);
    const rightDate = toDateValue(right.createdAt ?? right.submittedAt);
    return (rightDate instanceof Date ? rightDate.getTime() : 0) - (leftDate instanceof Date ? leftDate.getTime() : 0);
  });
}

export function watchCollection(collectionName, onData, onError) {
  if (!db) {
    onError(new Error("Firestore is not configured."));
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

export async function uploadImage(file, folder) {
  if (!storage) {
    throw new Error("Firebase Storage is not configured. Set VITE_FIREBASE_STORAGE_BUCKET and enable Storage for this project.");
  }
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    throw new Error("Choose a valid image file.");
  }
  if (file.size >= 10 * 1024 * 1024) throw new Error("Images must be smaller than 10 MB.");
  const safeName = file.name.replace(/[^\w.-]/g, "_");
  const imageRef = ref(storage, `${folder}/${crypto.randomUUID()}-${safeName}`);
  await uploadBytes(imageRef, file, { contentType: file.type });
  return { url: await getDownloadURL(imageRef), path: imageRef.fullPath };
}

export async function deleteStorageFile(path) {
  if (!storage) throw new Error("Firebase Storage is not configured.");
  await deleteObject(ref(storage, path));
}
