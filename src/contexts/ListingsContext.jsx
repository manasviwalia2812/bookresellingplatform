import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
// 1. Import all the new functions we need
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc,
  doc,       // <-- NEW
  deleteDoc, // <-- NEW
  where,     // <-- NEW
  getDocs    // <-- NEW
} from 'firebase/firestore';

const ListingsContext = createContext(null);

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, db, appId, loading: authLoading } = useAuth();

  // --- PRIVATE LISTENER (No Change) ---
  useEffect(() => {
    if (authLoading) return; 
    if (!db || !user) {
      setListings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const userId = user.uid;
    const collectionPath = `artifacts/${appId}/users/${userId}/listings`;
    const q = query(collection(db, collectionPath));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const allListings = [];
      querySnapshot.forEach((doc) => {
        allListings.push({ id: doc.id, ...doc.data() });
      });
      allListings.sort((a, b) => (b.id > a.id ? 1 : -1));
      setListings(allListings);
      setLoading(false);
    }, (error) => {
      console.error("ListingsContext: Error fetching listings:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, db, appId, authLoading]);

  // --- "ADD LISTING" FUNCTION (No Change) ---
  const addListing = async (book) => {
    if (!db || !user) {
      console.error("Cannot add listing: No database or user.");
      return;
    }
    const userId = user.uid;
    const userEmail = (user.isAnonymous || !user.email) ? "Guest Seller" : user.email;
    const privateBookData = { ...book }; // book object now contains 'isbn'
    const publicBookData = {
      ...book, // book object now contains 'isbn'
      sellerId: userId,
      sellerEmail: userEmail,
      listedAt: new Date().toISOString()
    };
    const privatePath = `artifacts/${appId}/users/${userId}/listings`;
    const publicPath = `artifacts/${appId}/public-listings`; 
    try {
      const privateWrite = addDoc(collection(db, privatePath), privateBookData);
      const publicWrite = addDoc(collection(db, publicPath), publicBookData);
      await Promise.all([privateWrite, publicWrite]); 
      console.log("Listing added to Firestore (private and public)!");
    } catch (error) {
      console.error("Error adding listing to both collections:", error);
    }
  };

  // --- 2. NEW DELETE FUNCTION ---
  const deleteListing = async (privateDocId, isbn) => {
    if (!db || !user) {
      console.error("Cannot delete: No database or user.");
      return;
    }
    if (!isbn) {
      console.error("Cannot delete public listing: ISBN is missing.");
      // This happens for old listings before you added the 'isbn' field
    }

    const userId = user.uid;

    try {
      // 1. Delete the private listing (Easy)
      const privatePath = `artifacts/${appId}/users/${userId}/listings/${privateDocId}`;
      await deleteDoc(doc(db, privatePath));
      console.log("Deleted private listing.");

      // 2. Find and delete the matching public listing (if isbn exists)
      if (isbn) {
        const publicPath = `artifacts/${appId}/public-listings`;
        // Find the public doc that has the same ISBN AND was posted by this user
        const q = query(
          collection(db, publicPath), 
          where("isbn", "==", isbn), 
          where("sellerId", "==", userId)
        );

        const querySnapshot = await getDocs(q);
        
        const deletePromises = [];
        querySnapshot.forEach((doc) => {
          console.log("Found public listing to delete:", doc.id);
          deletePromises.push(deleteDoc(doc.ref));
        });
        
        await Promise.all(deletePromises);
        console.log("All matching public listings deleted.");
      }
    } catch (error) {
      console.error("Error deleting listing:", error);
    }
  };
  // ------------------------------

  // 3. --- UPDATE THE VALUE ---
  // Add `deleteListing` to the "bulletin board"
  const value = {
    listings,
    loadingListings: loading,
    addListing,
    deleteListing // <-- ADD THIS
  };

  return (
    <ListingsContext.Provider value={value}>
      {children}
    </ListingsContext.Provider>
  );
}

// ... (useListings hook is correct) ...
export function useListings() {
  const context = useContext(ListingsContext);
  if (!context) {
    throw new Error('useListings must be used within a ListingsProvider');
  }
  return context;
}