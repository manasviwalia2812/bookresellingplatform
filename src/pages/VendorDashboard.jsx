import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import CelebrationOverlay from '../components/CelebrationOverlay';
import { PLACEHOLDER_COVER_URL } from '../utils/openLibrary';

function VendorDashboard() {
  const [pendingSales, setPendingSales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const { db, appId, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!db) {
      setError('Database connection not found.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/pending-vendor-sales`;
    const q = query(collection(db, collectionPath));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const salesList = [];
        querySnapshot.forEach((docSnap) => {
          salesList.push({
            id: docSnap.id,
            ...docSnap.data(),
          });
        });
        salesList.sort((a, b) => {
          const timeA = a.requestedAt || a.id;
          const timeB = b.requestedAt || b.id;
          return timeB > timeA ? 1 : -1;
        });
        setPendingSales(salesList);
        setIsLoading(false);
      },
      (err) => {
        console.error('VendorDashboard: Error fetching pending sales:', err);
        setError('Could not fetch pending sales.');
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [db, appId, authLoading]);

  const handleAcceptOffer = async (saleId) => {
    if (!db) return;

    const docPath = `artifacts/${appId}/pending-vendor-sales/${saleId}`;
    const saleDocRef = doc(db, docPath);

    try {
      await deleteDoc(saleDocRef);
      setShowCelebration(true);
    } catch (err) {
      console.error('Error accepting offer: ', err);
      alert('Failed to accept offer. Please try again.');
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading pending offers...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    if (pendingSales.length === 0) {
      return (
        <div className="vendor-card" style={{ textAlign: 'center', padding: '24px' }}>
          <p style={{ justifyContent: 'center', marginBottom: '12px' }}>
            No pending vendor offers found.
          </p>
          <Link to="/sell" className="btn btn-primary" style={{ maxWidth: '220px', margin: '0 auto' }}>
            Send a Vendor Offer
          </Link>
        </div>
      );
    }
    return (
      <div className="book-list">
        {pendingSales.map((sale) => (
          <SaleRequestCard
            key={sale.id}
            sale={sale}
            onAccept={handleAcceptOffer}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <AppHeader title="Vendor Dashboard" />
      <div className="screen-content">
        <h3 className="section-title">Pending Student Offers</h3>
        {renderContent()}
      </div>

      {showCelebration && (
        <CelebrationOverlay onClose={() => setShowCelebration(false)} />
      )}
    </>
  );
}

function SaleRequestCard({ sale, onAccept }) {
  const book = sale.book || {};
  const seller = sale.seller || {};
  const condition = book.condition || 'N/A';

  const [isAccepting, setIsAccepting] = useState(false);

  const handleClick = async () => {
    setIsAccepting(true);
    await onAccept(sale.id);
    setIsAccepting(false);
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
        <h3>{book.title || 'Untitled Book'}</h3>
        <p>{book.author || 'Unknown Author'}</p>
        <p style={{ fontSize: '14px', color: '#555', fontStyle: 'italic' }}>
          Condition: {condition}
        </p>
        <p style={{ fontSize: '14px', color: '#555' }}>
          Seller: {seller.email || 'Student'}
        </p>

        <div
          className="book-meta"
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="book-price" style={{ color: '#D8000C', fontSize: '18px' }}>
            Vendor Offer: ₹{sale.offerPrice}
          </span>
          <button
            className="btn btn-primary"
            style={{ padding: '10px 16px', width: 'auto' }}
            onClick={handleClick}
            disabled={isAccepting}
          >
            {isAccepting ? 'Accepting...' : 'Accept Offer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default VendorDashboard;
