import { useState, useEffect } from 'react';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
// 1. Import the new functions we need
import { collection, query, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
// 2. Import the celebration component
import CelebrationOverlay from '../components/CelebrationOverlay';

function VendorDashboard() {
  const [pendingSales, setPendingSales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // 3. Add state to show the "Woohoo!"
  const [showCelebration, setShowCelebration] = useState(false);

  const { db, appId, loading: authLoading } = useAuth();

  // This useEffect (listener) is still perfect
  useEffect(() => {
    // ... (no changes here) ...
    if (authLoading) return;
    if (!db) {
      setError("Database connection not found.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/pending-vendor-sales`;
    const q = query(collection(db, collectionPath));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const salesList = [];
      querySnapshot.forEach((doc) => {
        salesList.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setPendingSales(salesList);
      setIsLoading(false);
    }, (err) => {
      console.error("VendorDashboard: Error fetching pending sales:", err);
      setError("Could not fetch pending sales.");
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [db, appId, authLoading]);

  // 4. --- NEW FUNCTION ---
  // This runs when a vendor clicks "Accept Offer"
  const handleAcceptOffer = async (saleId) => {
    if (!db) return;

    // Create a reference to the specific document in the database
    const docPath = `artifacts/${appId}/pending-vendor-sales/${saleId}`;
    const saleDocRef = doc(db, docPath);

    try {
      // Delete the document from the "pending" queue
      await deleteDoc(saleDocRef);
      
      // (In a real app, we'd also add this to an "accepted-sales" collection)
      
      // 5. Trigger the celebration!
      setShowCelebration(true);

    } catch (err) {
      console.error("Error accepting offer: ", err);
      alert("Failed to accept offer. Please try again.");
    }
  };
  // -----------------------

  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading pending offers...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    if (pendingSales.length === 0) {
      return <div className="error-msg">No pending vendor offers found.</div>;
    }
    return (
      <div className="book-list">
        {pendingSales.map(sale => (
          // 6. Pass the function down to the card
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

      {/* 7. Render the celebration overlay when state is true */}
      {showCelebration && (
        <CelebrationOverlay onClose={() => setShowCelebration(false)} />
      )}
    </>
  );
}

// --- UPDATED SUB-COMPONENT ---
// It now needs to accept the `onAccept` prop
function SaleRequestCard({ sale, onAccept }) {
  const { book, seller, offerPrice } = sale;
  const condition = book.condition || 'N/A';
  
  // 8. Add a local loading state for the button
  const [isAccepting, setIsAccepting] = useState(false);

  const handleClick = async () => {
    setIsAccepting(true);
    await onAccept(sale.id);
    // We don't need to set isAccepting(false) because
    // the component will be removed from the list on success
  };

  return (
    <div className="book-card">
      <img src={book.coverUrl} alt={book.title} className="book-cover" />
      <div className="book-details">
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        <p style={{fontSize: '14px', color: '#555', fontStyle: 'italic'}}>
          Condition: {condition}
        </p>
        <p style={{fontSize: '14px', color: '#555'}}>
          Seller: {seller.email}
        </p>
        
        <div className="book-meta" style={{marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span className="book-price" style={{color: '#D8000C', fontSize: '18px'}}>
            Vendor Offer: ₹{offerPrice}
          </span>
          {/* 9. Update the button */}
          <button 
            className="btn btn-primary" 
            style={{padding: '10px 16px', width: 'auto'}}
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