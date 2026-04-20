import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId) {
  throw new Error("Missing FIREBASE_PROJECT_ID");
}

const hasServiceAccount = Boolean(clientEmail && privateKey);
export const hasFirebaseAdminCredentials = hasServiceAccount;

const appOptions = hasServiceAccount
  ? {
      credential: cert({ projectId, clientEmail: clientEmail!, privateKey: privateKey! }),
      projectId,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    }
  : {
      projectId,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    };

const app =
  getApps()[0] ??
  initializeApp(appOptions);

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
export const adminStorage = getStorage(app);

