import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function getFirebaseAdminServices() {
  if (!getApps().length) {
    // Important! initializeApp() is called without any arguments because Firebase App Hosting
    // integrates with the initializeApp() function to provide the environment variables needed to
    // populate the FirebaseOptions in production. It is critical that we attempt to call initializeApp()
    // without arguments.
    let app: App;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      app = initializeApp();
    } catch (e) {
      // Only warn in production because it's normal to use the firebaseConfig to initialize
      // during development
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      app = initializeApp({
        credential: undefined, // No credential needed for App Hosting
        projectId: firebaseConfig.projectId,
      });
    }

    return getAdminSdks(app);
  }

  // If already initialized, return the SDKs with the already initialized App
  return getAdminSdks(getApp());
}

export function getAdminSdks(app: App) {
  return {
    app,
    auth: getAuth(app),
    firestore: getFirestore(app)
  };
}
