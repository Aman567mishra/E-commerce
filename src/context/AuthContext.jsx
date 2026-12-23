// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, provider, db } from "../firebaseConfig";
import { signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Function to sync user data with Firestore (always called on login/refresh)
  const syncUserData = async (firebaseUser) => {
    if (!firebaseUser) return;
    const userRef = doc(db, "User_Data", firebaseUser.uid);
    const snapshot = await getDoc(userRef);

    const userData = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || "",
      photoURL: firebaseUser.photoURL || "",
      lastLogin: serverTimestamp(),
    };

    if (!snapshot.exists()) {
      // First time login: create document with additional fields
      await setDoc(userRef, {
        ...userData,
        role: "user",          // default role
        createdAt: serverTimestamp(),
      });
    } else {
      // Update existing: refresh name, photo, and lastLogin
      await updateDoc(userRef, {
        name: firebaseUser.displayName || "",
        photoURL: firebaseUser.photoURL || "",
        lastLogin: serverTimestamp(),
      });
    }
  };

  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, provider);
    const currentUser = result.user;
    await syncUserData(currentUser);
    setUser(currentUser);
    return currentUser;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserData(currentUser);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);