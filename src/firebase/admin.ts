import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';
import { headers } from 'next/headers';

type AdminServices = {
    app: App;
    auth: Auth & { currentUser: { uid: string } | null };
    firestore: FirebaseFirestore.Firestore;
};


// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export async function getFirebaseAdminServices(): Promise<AdminServices> {
    if (!getApps().length) {
        let app: App;
        try {
            app = initializeApp();
        } catch (e) {
            if (process.env.NODE_ENV === "production") {
                console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
            }
            app = initializeApp({
                credential: undefined, // No credential needed for App Hosting
                projectId: firebaseConfig.projectId,
            });
        }
    }

    return await getAdminSdks(getApp());
}

export async function getAdminSdks(app: App): Promise<AdminServices> {
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    const authorization = headers().get("Authorization");
    let currentUser: { uid: string } | null = null;

    if (authorization) {
        const idToken = authorization.split('Bearer ')[1];
        if (idToken) {
            try {
                const decodedToken = await auth.verifyIdToken(idToken);
                currentUser = { uid: decodedToken.uid };
            } catch (error) {
                console.error("Error verifying ID token:", error);
            }
        }
    }

    // Augment the auth object with the currentUser
    const augmentedAuth = Object.assign(auth, { currentUser });

    return {
        app,
        auth: augmentedAuth,
        firestore,
    };
}
