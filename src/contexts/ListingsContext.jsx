import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import {
  collection,
  query,
  onSnapshot,
  addDoc,
  doc,
  deleteDoc,
  where,
  getDocs,
} from 'firebase/firestore';

const ListingsContext = createContext(null);

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, db, appId, loading: authLoading } = useAuth();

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
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const allListings = [];
        querySnapshot.forEach((docSnap) => {
          allListings.push({ id: docSnap.id, ...docSnap.data() });
        });
        allListings.sort((a, b) => {
          const timeA = a.listedAt || a.id;
          const timeB = b.listedAt || b.id;
          return timeB > timeA ? 1 : -1;
        });
        setListings(allListings);
        setLoading(false);
      },
      (error) => {
        console.error('ListingsContext: Error fetching listings:', error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user, db, appId, authLoading]);

  const addListing = async (book) => {
    if (!db || !user) {
      throw new Error('Cannot add listing: No database or user.');
    }

    const userId = user.uid;
    const userEmail = user.isAnonymous || !user.email ? 'Guest Seller' : user.email;
    const listedAt = new Date().toISOString();

    const publicBookData = {
      ...book,
      sellerId: userId,
      sellerEmail: userEmail,
      listedAt,
    };

    const privatePath = `artifacts/${appId}/users/${userId}/listings`;
    const publicPath = `artifacts/${appId}/public-listings`;

    const publicDocRef = await addDoc(collection(db, publicPath), publicBookData);
    await addDoc(collection(db, privatePath), {
      ...book,
      listedAt,
      publicListingId: publicDocRef.id,
    });
  };

  const deleteListing = async (privateDocId, isbn, publicListingId) => {
    if (!db || !user) {
      console.error('Cannot delete: No database or user.');
      return;
    }

    const userId = user.uid;

    try {
      const privatePath = `artifacts/${appId}/users/${userId}/listings/${privateDocId}`;
      await deleteDoc(doc(db, privatePath));

      const publicPath = `artifacts/${appId}/public-listings`;

      if (publicListingId) {
        await deleteDoc(doc(db, `${publicPath}/${publicListingId}`));
        return;
      }

      if (isbn) {
        const q = query(
          collection(db, publicPath),
          where('isbn', '==', isbn),
          where('sellerId', '==', userId)
        );
        const querySnapshot = await getDocs(q);
        const deletePromises = [];
        querySnapshot.forEach((docSnap) => {
          deletePromises.push(deleteDoc(docSnap.ref));
        });
        await Promise.all(deletePromises);
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
    }
  };

  const value = {
    listings,
    loadingListings: loading,
    addListing,
    deleteListing,
  };

  return (
    <ListingsContext.Provider value={value}>
      {children}
    </ListingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useListings() {
  const context = useContext(ListingsContext);
  if (!context) {
    throw new Error('useListings must be used within a ListingsProvider');
  }
  return context;
}
