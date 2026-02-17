import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from "firebase/auth";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  type FirebaseStorage,
} from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Only initialize Firebase if we have a valid config (prevents build-time errors)
let app: FirebaseApp | undefined;
let auth: Auth;
let storage: FirebaseStorage;

function getFirebaseApp() {
  if (!app) {
    if (!firebaseConfig.apiKey) {
      // During build/SSR without env vars, return a dummy -- client will reinit
      return undefined;
    }
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  }
  return app;
}

function getFirebaseAuth(): Auth {
  if (!auth) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) {
      // Return a proxy that won't break during SSR/build
      return {} as Auth;
    }
    auth = getAuth(firebaseApp);
  }
  return auth;
}

function getFirebaseStorage(): FirebaseStorage {
  if (!storage) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) {
      return {} as FirebaseStorage;
    }
    storage = getStorage(firebaseApp);
  }
  return storage;
}

const googleProvider = new GoogleAuthProvider();

// Sign in with Google
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(getFirebaseAuth(), googleProvider);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

// Sign out
export async function signOut() {
  try {
    await firebaseSignOut(getFirebaseAuth());
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

// Upload image to Firebase Storage
export async function uploadImage(
  file: File,
  path: string
): Promise<string> {
  const storageRef = ref(getFirebaseStorage(), path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

// Upload multiple listing images
export async function uploadListingImages(
  files: File[],
  userId: string
): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
    const path = `listings/${userId}/${timestamp}_${safeName}`;
    const url = await uploadImage(file, path);
    urls.push(url);
  }
  return urls;
}

export { getFirebaseAuth as getAuth, onAuthStateChanged, type User };

// Export auth getter for use in context
export const firebaseAuth = {
  get current() {
    return getFirebaseAuth();
  },
};
