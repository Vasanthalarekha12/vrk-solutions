import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDK-t_0YQfm1c3ea-R2kk1NM-AFhM_tXjk',
  authDomain: 'vrk-solutions.firebaseapp.com',
  projectId: 'vrk-solutions',
  storageBucket: 'vrk-solutions.firebasestorage.app',
  messagingSenderId: '916174533000',
  appId: '1:916174533000:web:01909d9364c4febf078a3d',
  measurementId: 'G-ZBF9063GLY',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const googleProvider = new GoogleAuthProvider();

void isSupported().then((ok) => {
  if (ok) getAnalytics(firebaseApp);
});
