import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  updateDoc, 
  addDoc, 
  deleteDoc,
  query,
  where
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Configure Google OAuth Provider with Workspace Scopes
export const googleProvider = new GoogleAuthProvider();

const scopes = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  'https://www.googleapis.com/auth/drive.file'
];

scopes.forEach(scope => {
  googleProvider.addScope(scope);
});

// Force Google to prompt for consent/account choice
googleProvider.setCustomParameters({
  prompt: 'consent'
});

// Cache the access token in memory
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Initialize auth state listener. Call this on app load.
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Sign in with Popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (isSigningIn) return null;
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth credential');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Firebase Google Sign-In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Retrieve Token
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

// Set token directly
export const setAccessToken = (token: string | null) => {
  cachedAccessToken = token;
};

// Sign Out
export const logoutUser = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// --- Real Cloud Firestore Database Persistence Helpers ---

// 1. Sync User Profile
export async function syncUserProfileToFirestore(uid: string, profileData: any): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      ...profileData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error syncing user profile to Firestore:', error);
  }
}

// 2. Fetch User Profiles
export async function fetchUsersFromFirestore(): Promise<any[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    const fetchedUsers: any[] = [];
    querySnapshot.forEach((docSnap) => {
      fetchedUsers.push({ uid: docSnap.id, ...docSnap.data() });
    });
    return fetchedUsers;
  } catch (error) {
    console.error('Error fetching users from Firestore:', error);
    return [];
  }
}

// 3. Sync Registration
export async function syncRegistrationToFirestore(regId: string, registrationData: any): Promise<void> {
  try {
    const regRef = doc(db, 'registrations', regId);
    await setDoc(regRef, {
      ...registrationData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error syncing registration to Firestore:', error);
  }
}

// 4. Fetch Registrations
export async function fetchRegistrationsFromFirestore(): Promise<any[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'registrations'));
    const fetchedRegs: any[] = [];
    querySnapshot.forEach((docSnap) => {
      fetchedRegs.push({ id: docSnap.id, ...docSnap.data() });
    });
    return fetchedRegs;
  } catch (error) {
    console.error('Error fetching registrations from Firestore:', error);
    return [];
  }
}

// 5. Sync Event
export async function syncEventToFirestore(eventId: string, eventData: any): Promise<void> {
  try {
    const eventRef = doc(db, 'events', eventId);
    await setDoc(eventRef, {
      ...eventData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error syncing event to Firestore:', error);
  }
}

// 6. Fetch Events
export async function fetchEventsFromFirestore(): Promise<any[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'events'));
    const fetchedEvents: any[] = [];
    querySnapshot.forEach((docSnap) => {
      fetchedEvents.push({ id: docSnap.id, ...docSnap.data() });
    });
    return fetchedEvents;
  } catch (error) {
    console.error('Error fetching events from Firestore:', error);
    return [];
  }
}

// 7. Sync Incident Report
export async function syncIncidentToFirestore(incidentId: string, incidentData: any): Promise<void> {
  try {
    const incidentRef = doc(db, 'incidents', incidentId);
    await setDoc(incidentRef, {
      ...incidentData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error syncing incident to Firestore:', error);
  }
}

// 8. Fetch Incidents
export async function fetchIncidentsFromFirestore(): Promise<any[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'incidents'));
    const fetchedIncidents: any[] = [];
    querySnapshot.forEach((docSnap) => {
      fetchedIncidents.push({ id: docSnap.id, ...docSnap.data() });
    });
    return fetchedIncidents;
  } catch (error) {
    console.error('Error fetching incidents from Firestore:', error);
    return [];
  }
}

