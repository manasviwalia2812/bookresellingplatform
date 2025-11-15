import React, { createContext, useState, useEffect, useContext } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
  // We have REMOVED signInAnonymously
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// --- 1. YOUR REAL FIREBASE CONFIG ---
const firebaseConfig = {
  apiKey: "AIzaSyDWwRdcj07t9oMLqf_5fAtqq2A85LTYHMQ",
  authDomain: "bookloop-project-a89d4.firebaseapp.com",
  projectId: "bookloop-project-a89d4",
  storageBucket: "bookloop-project-a89d4.firebasestorage.app",
  messagingSenderId: "45086951640",
  appId: "1:45086951640:web:a57dee6376c1dbb25befad",
  measurementId: "G-JSPFSE3H0V"
};
// ------------------------------------------

// --- 2. INITIALIZE FIREBASE ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- THIS IS THE FIX ---
// Change from firebaseConfig.appId to firebaseConfig.projectId
const appId = firebaseConfig.projectId;
// -----------------------

// --- 3. CREATE THE CONTEXT ---
const AuthContext = createContext(null);

// --- 4. CREATE THE PROVIDER COMPONENT ---
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] =useState(true);

  // --- 5. AUTH LISTENER (THE FIX IS HERE) ---
  useEffect(() => {
    // This is the single source of truth.
    // It runs when a user logs in, logs out, or the page loads
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user); // This will be the user object OR null
      setLoading(false); // We are done loading
    });

    // Cleanup
    return () => unsubscribe();
  }, []); // Runs once on app load

  // --- 6. AUTH FUNCTIONS (SIMPLIFIED) ---
  // These are now much simpler
  const signup = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth); // Just sign out. That's it.
  };

  // 7. THE "BULLETIN BOARD" VALUE
  const value = {
    user,
    loading,
    appId,
    db,
    signup,
    login,
    logout
  };

  if (loading) {
    return <div className="loader">Authenticating...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// --- 8. THE "SHORTCUT" HOOK (no change) ---
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}