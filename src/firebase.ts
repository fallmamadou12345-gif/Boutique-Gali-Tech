import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { toast } from 'sonner';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async (useRedirect = false) => {
  try {
    if (useRedirect) {
      await signInWithRedirect(auth, googleProvider);
    } else {
      await signInWithPopup(auth, googleProvider);
    }
  } catch (error: any) {
    console.error("Erreur de connexion:", error);
    if (error.code === 'auth/unauthorized-domain') {
      toast.error("Le domaine de l'application n'est pas autorisé dans Firebase. Veuillez ajouter ce domaine dans Firebase Console > Authentication > Settings > Authorized domains.");
    } else if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request' || error.code === 'auth/web-storage-unsupported') {
      // Fallback to redirect if popup is blocked or closed
      console.log("Popup bloqué ou fermé, tentative de connexion par redirection...");
      await signInWithRedirect(auth, googleProvider);
    } else {
      toast.error("Erreur lors de la connexion: " + error.message);
      // Fallback to redirect on other weird errors just in case
      await signInWithRedirect(auth, googleProvider);
    }
  }
};
export const logout = () => signOut(auth);
