import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { firebaseConfig } from './config';
import { headers } from 'next/headers';

type AdminServices = {
    app: App;
    auth: Auth & { currentUser: { uid: string } | null };
    firestore: FirebaseFirestore.Firestore;
    storage: ReturnType<typeof getStorage>;
};

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export async function getFirebaseAdminServices(): Promise<AdminServices> {
    if (!getApps().length) {
        let app: App;
        try {
            // First try automatic initialization
            app = initializeApp();
        } catch (e) {
            console.warn('Automatic initialization failed. Falling back to explicit config.', e);
            // Fallback to explicit configuration with your project ID
            app = initializeApp({
                projectId: firebaseConfig.projectId, // This is the critical fix
            });
        }
    }

    return await getAdminSdks(getApp());
}

export async function getAdminSdks(app: App): Promise<AdminServices> {
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    const storage = getStorage(app);
    const authorization = (await headers()).get("Authorization");
    let currentUser: { uid: string } | null = null;

    if (authorization) {
        const idToken = authorization.split('Bearer ')[1];
        if (idToken) {
            try {
                const decodedToken = await auth.verifyIdToken(idToken);
                currentUser = { uid: decodedToken.uid };
            } catch (error) {
                console.error("Error verifying ID token:", error);
                throw error; // Re-throw to surface the error
            }
        }
    }

    // Augment the auth object with the currentUser
    const augmentedAuth = Object.assign(auth, { currentUser });

    return {
        app,
        auth: augmentedAuth,
        firestore,
        storage,
    };
}