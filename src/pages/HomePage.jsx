import { Link } from 'react-router-dom';
import { useListings } from '../contexts/ListingsContext';
import ProfileDropdown from '../components/ProfileDropdown';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot, limit } from 'firebase/firestore';
import { PLACEHOLDER_COVER_URL } from '../utils/openLibrary';

function HomePage() {
  const { listings, deleteListing, loadingListings } = useListings();

  const [nearbyVendors, setNearbyVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [myVendorOffers, setMyVendorOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const { user, db, appId, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!db) {
      setLoadingVendors(false);
      return;
    }

    setLoadingVendors(true);
    const collectionPath = `artifacts/${appId}/public-vendors`;
    const q = query(collection(db, collectionPath), limit(2));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const vendorsList = [];
        querySnapshot.forEach((docSnap) => {
          vendorsList.push({ id: docSnap.id, ...docSnap.data() });
        });
        setNearbyVendors(vendorsList);
        setLoadingVendors(false);
      },
      (error) => {
        console.error('HomePage: Error fetching vendors:', error);
        setLoadingVendors(false);
      }
    );

    return () => unsubscribe();
  }, [db, appId, authLoading]);

  useEffect(() => {
    if (authLoading) return;
    if (!db || !user) {
      setMyVendorOffers([]);
      setLoadingOffers(false);
      return;
    }

    setLoadingOffers(true);
    const collectionPath = `artifacts/${appId}/pending-vendor-sales`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const offers = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data?.seller?.uid === user.uid) {
            offers.push({ id: docSnap.id, ...data });
          }
        });
        setMyVendorOffers(offers);
        setLoadingOffers(false);
      },
      (error) => {
        console.error('HomePage: Error fetching vendor offers:', error);
        setLoadingOffers(false);
      }
    );

    return () => unsubscribe();
  }, [db, user, appId, authLoading]);

  const renderListings = () => {
    if (loadingListings) {
      return <div className="loader">Loading listings...</div>;
    }
    if (listings.length === 0) {
      return (
        <div className="vendor-card">
          <p style={{ marginBottom: '12px' }}>You haven't listed any books yet.</p>
          <Link to="/sell" className="btn btn-outline" style={{ padding: '10px 14px', fontSize: '14px' }}>
            List Your First Book
          </Link>
        </div>
      );
    }
    return listings.map((book) => (
      <BookCard key={book.id} book={book} onDelete={deleteListing} />
    ));
  };

  const renderNearbyVendors = () => {
    if (loadingVendors) {
      return <div className="loader" style={{ padding: '16px 0' }}>Loading vendors...</div>;
    }
    if (nearbyVendors.length === 0) {
      return (
        <div className="vendor-card">
          <p>No nearby vendors found.</p>
        </div>
      );
    }
    return nearbyVendors.map((vendor) => (
      <HomePageVendorCard key={vendor.id} vendor={vendor} />
    ));
  };

  const renderVendorOffers = () => {
    if (loadingOffers) {
      return <div className="loader" style={{ padding: '16px 0' }}>Loading vendor offers...</div>;
    }
    if (myVendorOffers.length === 0) {
      return (
        <div className="vendor-card">
          <p>No pending vendor offers yet.</p>
        </div>
      );
    }
    return myVendorOffers.map((offer) => (
      <div className="vendor-card" key={offer.id}>
        <h3>{offer.book?.title || 'Book Offer'}</h3>
        <p style={{ justifyContent: 'space-between' }}>
          <span>Status: {offer.status || 'pending'}</span>
          <span className="book-price">₹{offer.offerPrice}</span>
        </p>
      </div>
    ));
  };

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

          <div className="home-col1">
            <h3 className="section-title">Nearby Vendors</h3>
            <div className="vendor-list">{renderNearbyVendors()}</div>

            <h3 className="section-title" style={{ marginTop: '24px' }}>
              Your Pending Vendor Offers
            </h3>
            <div className="vendor-list">{renderVendorOffers()}</div>
          </div>

          <div className="home-col2">
            <h3 className="section-title">Your Listings</h3>
            <div className="book-list">{renderListings()}</div>
          </div>
        </div>
      </div>
    </>
  );
}

function HomePageVendorCard({ vendor }) {
  const ratingNum = Number(vendor.rating) || 0;
  const distanceNum = Number(vendor.distance_km) || 0;

  return (
    <div className="vendor-card">
      <h3>{vendor.name}</h3>
      <p>
        {ratingNum > 0 ? (
          <>
            <i className="fas fa-star"></i> {ratingNum.toFixed(1)} &nbsp;•&nbsp;{' '}
          </>
        ) : (
          <>
            <i className="fas fa-store" style={{ color: '#aaa' }}></i> &nbsp;
          </>
        )}
        {distanceNum} km away
      </p>
    </div>
  );
}

function BookCard({ book, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const ratingNum = Number(book.rating) || 0;
  const condition = book.condition || '';
  const conditionText = condition
    ? `Condition: ${condition.charAt(0).toUpperCase() + condition.slice(1)}`
    : '';

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete(book.id, book.isbn, book.publicListingId);
    setIsDeleting(false);
  };

  return (
    <div className="book-card">
      <img
        src={book.coverUrl || PLACEHOLDER_COVER_URL}
        alt={book.title || 'Book cover'}
        className="book-cover"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = PLACEHOLDER_COVER_URL;
        }}
      />
      <div className="book-details">
        <h3>{book.title}</h3>
        <p>{book.author || 'Unknown Author'}</p>

        {conditionText && (
          <p style={{ fontSize: '14px', color: '#555', fontStyle: 'italic' }}>
            {conditionText}
          </p>
        )}

        <div className="book-meta" style={{ marginTop: '8px' }}>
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
            textAlign: 'right',
          }}
        >
          {isDeleting ? (
            <i className="fas fa-spinner fa-spin"></i>
          ) : (
            <i className="fas fa-trash-alt"></i>
          )}
        </button>
      </div>
    </div>
  );
}

export default HomePage;
