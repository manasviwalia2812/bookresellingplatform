import { Link } from 'react-router-dom';
import { useListings } from '../contexts/ListingsContext';
import ProfileDropdown from '../components/ProfileDropdown';
import React, { useState, useEffect } from 'react'; // We need useEffect
// --- 1. NEW IMPORTS ---
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot, limit } from 'firebase/firestore'; // Import limit
// ----------------------

function HomePage() {
  // --- State for Your Listings (Existing) ---
  const { listings, deleteListing, loadingListings } = useListings();
  
  // --- 2. NEW STATE FOR NEARBY VENDORS ---
  const [nearbyVendors, setNearbyVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const { db, appId, loading: authLoading } = useAuth(); // Get db connection
  // --------------------------------------

  // --- 3. NEW EFFECT FOR FETCHING VENDORS ---
  useEffect(() => {
    if (authLoading) return; // Wait for auth to be ready
    if (!db) {
      setLoadingVendors(false);
      return; // No db connection
    }

    setLoadingVendors(true);
    const collectionPath = `artifacts/${appId}/public-vendors`;
    
    // We create a query to get only the first 2 vendors
    const q = query(collection(db, collectionPath), limit(2)); 

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const vendorsList = [];
      querySnapshot.forEach((doc) => {
        vendorsList.push({ id: doc.id, ...doc.data() });
      });
      setNearbyVendors(vendorsList);
      setLoadingVendors(false);
    }, (error) => {
      console.error("HomePage: Error fetching vendors:", error);
      setLoadingVendors(false);
    });

    // Cleanup the listener
    return () => unsubscribe();
  }, [db, appId, authLoading]); // Re-run if auth changes
  // ----------------------------------------

  // --- Render function for "Your Listings" (Existing) ---
  const renderListings = () => {
    if (loadingListings) {
      return <div className="loader">Loading listings...</div>;
    }
    if (listings.length === 0) {
      return (
        <div className="vendor-card">
          <p>You haven't listed any books yet.</p>
        </div>
      );
    }
    return listings.map(book => (
      <BookCard 
        key={book.id} 
        book={book} 
        onDelete={deleteListing} 
      />
    ));
  };

  // --- 4. NEW RENDER FUNCTION FOR VENDORS ---
  const renderNearbyVendors = () => {
    if (loadingVendors) {
      return <div className="loader" style={{padding: '16px 0'}}>Loading vendors...</div>;
    }
    if (nearbyVendors.length === 0) {
      return (
        <div className="vendor-card">
          <p>No nearby vendors found.</p>
        </div>
      );
    }
    return nearbyVendors.map(vendor => (
      <HomePageVendorCard key={vendor.id} vendor={vendor} />
    ));
  };
  // ------------------------------------------

  return (
    <>
      <div className="home-header">
        <div className="login-header" style={{ marginBottom: 0 }}>
          <div className="logo-icon"></div>
          <span className="logo-text">BookLoop</span>
        </div>
        <ProfileDropdown />
      </div>
      
      <div className="screen-content">
        <div className="home-layout">
          <div className="action-buttons">
            <Link to="/sell" className="btn btn-primary">Sell Books</Link>
            <Link to="/search" className="btn btn-primary">Buy Books</Link>
          </div>

          {/* --- 5. UPDATED VENDOR COLUMN --- */}
          <div className="home-col1">
            <h3 className="section-title">Nearby Vendors</h3>
            <div className="vendor-list">
              {renderNearbyVendors()}
            </div>
          </div>

          <div className="home-col2">
            <h3 className="section-title">Your Listings</h3>
            <div className="book-list">
              {renderListings()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// --- 6. NEW VENDOR CARD (Simple version for home page) ---
function HomePageVendorCard({ vendor }) {
  const ratingNum = Number(vendor.rating) || 0;
  const distanceNum = Number(vendor.distance_km) || 0;
  
  return (
    <div className="vendor-card">
      <h3>{vendor.name}</h3>
      <p>
        {/* Show star only if rating > 0 */}
        {ratingNum > 0 ? (
          <><i className="fas fa-star"></i> {ratingNum.toFixed(1)} &nbsp;•&nbsp; </>
        ) : (
          <><i className="fas fa-store" style={{color: '#aaa'}}></i> &nbsp;</>
        )}
        {distanceNum} km away
      </p>
    </div>
  );
}
// ----------------------------------------------------


// --- Existing BookCard component (No change) ---
function BookCard({ book, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);
  
  const ratingNum = Number(book.rating) || 0;
  const condition = book.condition || '';
  let conditionText = '';
  if (condition) {
    conditionText = `Condition: ${condition.charAt(0).toUpperCase() + condition.slice(1)}`;
  }

  const handleDelete = async () => {
    if (!book.isbn) {
      alert("Error: Cannot delete this listing because it's missing its ISBN. Please re-list this book.");
      return;
    }
    setIsDeleting(true);
    await onDelete(book.id, book.isbn);
  };

  return (
    <div className="book-card">
      <img src={book.coverUrl} alt={book.title} className="book-cover" />
      <div className="book-details">
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        
        {conditionText && (
          <p style={{fontSize: '14px', color: '#555', fontStyle: 'italic'}}>
            {conditionText}
          </p> 
        )}

        <div className="book-meta" style={{marginTop: '8px'}}>
          {ratingNum > 0 ? (
            <span className="book-rating">
              <i className="fas fa-star"></i> {ratingNum.toFixed(1)}
            </span>
          ) : (
            <span></span>
          )}
          <span className="book-price">₹{book.price}</span>
        </div>
        
        <button 
          onClick={handleDelete}
          disabled={isDeleting}
          title="Delete Listing"
          style={{
            background: 'none',
            border: 'none',
            color: '#D8000C',
            cursor: 'pointer',
            padding: '8px 0 0 0',
            fontSize: '16px',
            width: '100%',
            textAlign: 'right'
          }}
        >
          {isDeleting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-trash-alt"></i>}
        </button>

      </div>
    </div>
  );
}

export default HomePage;