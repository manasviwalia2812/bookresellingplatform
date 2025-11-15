import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useListings } from '../contexts/ListingsContext';
// 1. Import useAuth to get the db and user info
import { useAuth } from '../contexts/AuthContext';
// 2. Import the new Firestore functions we need
import { collection, addDoc } from 'firebase/firestore';


// --- 3. PRICING RULES (Your "AI Pricing") ---
// We define your new business logic here
const PRICING_RULES = {
  p2p: { // Price for "List for Students"
    'new': 0.7,      // 70% of MRP
    'like-new': 0.6, // 60% of MRP
    'good': 0.5,
    'acceptable': 0.4
  },
  vendor: { // Price for "Sell to Vendor"
    'new': 0.4,      // 40% of MRP
    'like-new': 0.3, // 30% of MRP
    'good': 0.25,
    'acceptable': 0.2
  }
};
// ---------------------------------------------


function SellPage() {
  // --- 4. NEW, EXPANDED STATE ---
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [rating, setRating] = useState(null);
  const [mrp, setMrp] = useState(''); // Max Retail Price
  const [condition, setCondition] = useState('');
  const [p2pPrice, setP2pPrice] = useState(''); // For "List for Students"
  const [vendorPrice, setVendorPrice] = useState(null); // For "Sell to Vendor"
  const [isFetching, setIsFetching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // For loading state
  // ---------------------------------

  const { addListing } = useListings(); // This is our P2P function
  const { db, appId, user } = useAuth(); // Get db and user for vendor sale
  const navigate = useNavigate();

  // --- 5. UPDATED: API FETCH LOGIC ---
  const handleFetchDetails = async () => {
    // ... (This function is the same as before, but we add one line) ...
    if (!isbn) {
      alert('Please enter an ISBN.');
      return;
    }
    setIsFetching(true);
    const url = `/api/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=details`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      const bookDataContainer = data[`ISBN:${isbn}`];

      if (bookDataContainer && bookDataContainer.details) {
        const details = bookDataContainer.details;
        const coverId = details.covers ? details.covers[0] : null;
        const apiCoverUrl = coverId 
          ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` 
          : 'https://placehold.co/80x120/eee/aaa?text=No+Cover';
        const apiRating = details.average_rating || 0;

        setTitle(details.title || '');
        setAuthor(details.authors ? details.authors[0].name : 'Unknown Author');
        setCoverUrl(apiCoverUrl);
        setRating(apiRating); 

        // --- CLEAR ALL PRICE FIELDS ---
        setMrp('');
        setCondition('');
        setP2pPrice('');
        setVendorPrice(null);
        // ------------------------------
      } else {
        alert('Book not found for that ISBN.');
        setTitle(''); setAuthor(''); setCoverUrl(''); setRating(null);
      }
    } catch (err) {
      console.error('Error fetching book details:', err);
      alert('Could not fetch book details. Check the console.');
    } finally {
      setIsFetching(false);
    }
  };

  // --- 6. NEW: MRP and CONDITION HANDLERS ---
  const handleMrpChange = (e) => {
    const newMrp = e.target.value;
    setMrp(newMrp);
    // When MRP changes, recalculate prices IF condition is set
    if (condition) {
      calculatePrices(newMrp, condition);
    }
  };

  const handleConditionChange = (e) => {
    const newCondition = e.target.value;
    setCondition(newCondition);
    // When condition changes, recalculate prices IF MRP is set
    if (mrp) {
      calculatePrices(mrp, newCondition);
    }
  };
  
  // --- 7. NEW: PRICING LOGIC (Your "AI") ---
  const calculatePrices = (mrpStr, condition) => {
    const mrpNum = parseFloat(mrpStr);
    const MINIMUM_PRICE = 85; // <-- 1. HERE IS YOUR NEW RULE

    if (isNaN(mrpNum) || mrpNum <= 0 || !condition) {
      setP2pPrice('');
      setVendorPrice(null);
      return;
    }

    // Calculate P2P Price
    const p2pRate = PRICING_RULES.p2p[condition];
    const calculatedP2p = (mrpNum * p2pRate);
    // 2. Use Math.max to enforce the minimum
    setP2pPrice( Math.max(calculatedP2p, MINIMUM_PRICE).toFixed(0) );

    // Calculate Vendor Price
    const vendorRate = PRICING_RULES.vendor[condition];
    const calculatedVendor = (mrpNum * vendorRate);
    // 3. Use Math.max again
    setVendorPrice( Math.max(calculatedVendor, MINIMUM_PRICE).toFixed(0) );
  };
  // -----------------------------------------

  // --- 8. UPDATED: P2P Submit (List for Students) ---
  const handleListForStudents = (event) => {
    event.preventDefault(); 
    if (!title || !p2pPrice || !condition) {
      alert('Please fetch details, enter MRP, and select a condition.');
      return;
    }
    addListing({ // This is your existing function from ListingsContext
      title, author, coverUrl,
      price: p2pPrice, // We use the P2P price
      condition, rating,isbn 
    });
    alert("Book successfully listed for students!");
    navigate('/home');
  };

  // --- 9. NEW: Vendor Submit (Sell to Vendor) ---
  const handleSellToVendor = async () => {
    if (!title || !vendorPrice || !condition) {
      alert('Please fetch details, enter MRP, and select a condition.');
      return;
    }
    
    setIsSubmitting(true);
    const saleRequest = {
      book: { title, author, coverUrl, isbn, mrp, rating, condition },
      offerPrice: vendorPrice,
      seller: {
        uid: user.uid,
        email: user.email
      },
      status: "pending", // This is what a vendor would see
      requestedAt: new Date().toISOString()
    };

    try {
      // This is our new collection path from the rules
      const collectionPath = `artifacts/${appId}/pending-vendor-sales`;
      await addDoc(collection(db, collectionPath), saleRequest);
      
      alert("Success! Your offer has been sent to local vendors. They will contact you if they accept.");
      navigate('/home'); // Go home after
    } catch (err) {
      console.error("Error submitting vendor sale:", err);
      alert("Error submitting offer. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  // ------------------------------------------

  // --- 10. UPDATED JSX ---
  return (
    <>
      <AppHeader title="Sell Book" />
      
      {/* This is now a <div>, not a <form>. 
        The buttons will control which function to call.
      */}
      <div className="sell-form-container">
        
        <div className="screen-content">
          <div className="sell-form-layout">
            
            <div className="sell-form-col1">
              {/* ISBN Fetching (Same as before) */}
              <div className="form-group" style={{display: 'flex', gap: '8px', alignItems: 'flex-end'}}>
                <div style={{flexGrow: 1}}>
                  <label htmlFor="isbn" style={{fontSize: '14px', fontWeight: '600', marginBottom: '4px', display: 'block'}}>Enter ISBN</label>
                  <input type="text" id="isbn" placeholder="e.g., 9780743273565"
                    value={isbn} onChange={(e) => setIsbn(e.target.value)} />
                </div>
                <button type="button" className="btn btn-primary" onClick={handleFetchDetails}
                  disabled={isFetching} style={{padding: '15px', flexShrink: 0, width: 'auto'}}>
                  {isFetching ? '...' : 'Fetch'}
                </button>
              </div>

              <hr style={{border: 'none', borderTop: '1px solid #eee', margin: '12px 0'}} />

              {/* Auto-filled fields (Same as before) */}
              <div className="form-group">
                <label>Book Title</label>
                <input type="text" placeholder="Auto-filled from ISBN" value={title} readOnly />
              </div>
              <div className="form-group">
                <label>Author</label>
                <input type="text" placeholder="Auto-filled from ISBN" value={author} readOnly />
              </div>
            </div>
            
            <div className="sell-form-col2">
              
              {/* --- NEW MRP FIELD --- */}
              <div className="form-group">
                <label htmlFor="mrp" style={{fontSize: '14px', fontWeight: '600', marginBottom: '4px', display: 'block'}}>Book MRP (₹)</label>
                <input 
                  type="number" 
                  id="mrp"
                  placeholder="Enter book's retail price"
                  value={mrp}
                  onChange={handleMrpChange}
                  disabled={!title} // Can't set MRP until book is fetched
                />
              </div>

              {/* --- UPDATED CONDITION FIELD --- */}
              <select 
                value={condition} 
                onChange={handleConditionChange} 
                required
                disabled={!mrp} // Can't set condition until MRP is set
              >
                <option value="" disabled>Condition</option>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="acceptable">Acceptable</option>
              </select>
              
              {/* --- UPDATED P2P PRICE (now auto-filled) --- */}
              <div className="form-group">
                <label>P2P Price (Suggested)</label>
                <input 
                  type="text" 
                  placeholder="Price (for P2P)"
                  value={p2pPrice ? `₹${p2pPrice}` : ''} // Show with ₹
                  readOnly // It's auto-calculated
                />
              </div>
              
              {/* --- DYNAMIC VENDOR OFFER BOX --- */}
              <div className="vendor-offer" id="vendor-offer-box">
                <div className="vendor-info">
                  <div className="vendor-avatar"><i className="fas fa-store"></i></div>
                  <div className="vendor-name">
                    <p>Vendor Offer</p>
                    <span>Standardized Rate</span>
                  </div>
                </div>
                {/* This is now dynamic! */}
                <span className="vendor-price" id="vendor-offer-price">
                  {vendorPrice ? `₹${vendorPrice}` : 'N/A'}
                </span>
              </div>
            </div>

          </div>
        </div>
        
        {/* --- UPDATED ACTIONS --- */}
        <div className="sell-actions">
          {/* "Sell to Vendor" button */}
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={handleSellToVendor}
            disabled={!vendorPrice || isSubmitting} // Can't sell if no offer
          >
            {isSubmitting ? 'Sending...' : 'Sell to Vendor'}
          </button>
          
          {/* "List for Students" button */}
          <button 
            type="button" 
            className="btn btn-outline"
            onClick={handleListForStudents}
            disabled={!p2pPrice || isSubmitting} // Can't list if no price
          >
            List for Students
          </button>
        </div>
      </div>
    </>
  );
}

export default SellPage;