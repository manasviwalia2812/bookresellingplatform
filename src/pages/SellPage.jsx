import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useListings } from '../contexts/ListingsContext';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import {
  fetchBookByIsbn,
  normalizeIsbn,
  PLACEHOLDER_COVER_URL,
} from '../utils/openLibrary';

const PRICING_RULES = {
  p2p: {
    'new': 0.7,
    'like-new': 0.6,
    'good': 0.5,
    'acceptable': 0.4,
  },
  vendor: {
    'new': 0.4,
    'like-new': 0.3,
    'good': 0.25,
    'acceptable': 0.2,
  },
};

const CATEGORIES = ['Textbooks', 'Novels', 'Non Fiction', 'Fiction'];

function SellPage() {
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('Textbooks');
  const [mrp, setMrp] = useState('');
  const [condition, setCondition] = useState('');
  const [p2pPrice, setP2pPrice] = useState('');
  const [vendorPrice, setVendorPrice] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchStatus, setFetchStatus] = useState(null);

  const { addListing } = useListings();
  const { db, appId, user } = useAuth();
  const navigate = useNavigate();

  const handleFetchDetails = async () => {
    const cleanIsbn = normalizeIsbn(isbn);
    if (!cleanIsbn) {
      setFetchStatus({ type: 'error', message: 'Please enter an ISBN.' });
      return;
    }

    setIsFetching(true);
    setFetchStatus(null);

    try {
      const book = await fetchBookByIsbn(cleanIsbn);

      if (book && book.title) {
        setIsbn(book.isbn);
        setTitle(book.title);
        setAuthor(book.author || 'Unknown Author');
        setCoverUrl(book.coverUrl || PLACEHOLDER_COVER_URL);
        setRating(book.rating || 0);
        setMrp('');
        setCondition('');
        setP2pPrice('');
        setVendorPrice(null);
        setFetchStatus({ type: 'success', message: 'Book details fetched!' });
      } else {
        setCoverUrl(PLACEHOLDER_COVER_URL);
        setRating(0);
        setFetchStatus({
          type: 'error',
          message: 'Book not found for that ISBN. You can enter the title and author manually.',
        });
      }
    } catch (err) {
      console.error('Error fetching book details:', err);
      const message =
        err.message === 'INVALID_ISBN'
          ? 'Please enter a valid 10- or 13-digit ISBN.'
          : 'Could not reach OpenLibrary right now. You can enter title and author manually.';
      setFetchStatus({ type: 'error', message });
    } finally {
      setIsFetching(false);
    }
  };

  const handleIsbnKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleFetchDetails();
    }
  };

  const calculatePrices = (mrpStr, selectedCondition) => {
    const mrpNum = parseFloat(mrpStr);
    const MINIMUM_PRICE = 85;

    if (isNaN(mrpNum) || mrpNum <= 0 || !selectedCondition) {
      setP2pPrice('');
      setVendorPrice(null);
      return;
    }

    const p2pRate = PRICING_RULES.p2p[selectedCondition];
    const calculatedP2p = mrpNum * p2pRate;
    setP2pPrice(Math.max(calculatedP2p, MINIMUM_PRICE).toFixed(0));

    const vendorRate = PRICING_RULES.vendor[selectedCondition];
    const calculatedVendor = mrpNum * vendorRate;
    setVendorPrice(Math.max(calculatedVendor, MINIMUM_PRICE).toFixed(0));
  };

  const handleMrpChange = (e) => {
    const newMrp = e.target.value;
    setMrp(newMrp);
    if (condition) {
      calculatePrices(newMrp, condition);
    }
  };

  const handleConditionChange = (e) => {
    const newCondition = e.target.value;
    setCondition(newCondition);
    if (mrp) {
      calculatePrices(mrp, newCondition);
    }
  };

  const handleListForStudents = async (event) => {
    event.preventDefault();
    if (!title.trim() || !p2pPrice || !condition) {
      alert('Please enter book details, MRP, and select a condition.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addListing({
        title: title.trim(),
        author: author.trim() || 'Unknown Author',
        coverUrl: coverUrl || PLACEHOLDER_COVER_URL,
        price: p2pPrice,
        condition,
        category,
        rating: rating || 0,
        isbn: normalizeIsbn(isbn),
      });
      alert('Book successfully listed for students!');
      navigate('/home');
    } catch (err) {
      console.error('Error listing book:', err);
      alert('Error listing book. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSellToVendor = async () => {
    if (!title.trim() || !vendorPrice || !condition) {
      alert('Please enter book details, MRP, and select a condition.');
      return;
    }
    if (!db || !user) {
      alert('You must be signed in to send a vendor offer.');
      return;
    }

    setIsSubmitting(true);
    const saleRequest = {
      book: {
        title: title.trim(),
        author: author.trim() || 'Unknown Author',
        coverUrl: coverUrl || PLACEHOLDER_COVER_URL,
        isbn: normalizeIsbn(isbn),
        mrp,
        rating: rating || 0,
        condition,
        category,
      },
      offerPrice: vendorPrice,
      seller: {
        uid: user.uid,
        email: user.email || 'Guest Seller',
      },
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };

    try {
      const collectionPath = `artifacts/${appId}/pending-vendor-sales`;
      await addDoc(collection(db, collectionPath), saleRequest);

      alert('Success! Your offer has been sent to local vendors. They will contact you if they accept.');
      navigate('/home');
    } catch (err) {
      console.error('Error submitting vendor sale:', err);
      alert('Error submitting offer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const mrpNum = parseFloat(mrp);
  const hasValidMrp = !isNaN(mrpNum) && mrpNum > 0;

  return (
    <>
      <AppHeader title="Sell Book" />

      <div className="sell-form-container">
        <div className="screen-content">
          <div className="sell-form-layout">
            <div className="sell-form-col1">
              <div className="form-group" style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                <div style={{ flexGrow: 1 }}>
                  <label htmlFor="isbn" style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', display: 'block' }}>
                    Enter ISBN
                  </label>
                  <input
                    type="text"
                    id="isbn"
                    placeholder="e.g., 9780743273565"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    onKeyDown={handleIsbnKeyDown}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleFetchDetails}
                  disabled={isFetching}
                  style={{ padding: '15px', flexShrink: 0, width: 'auto' }}
                >
                  {isFetching ? 'Fetching...' : 'Fetch'}
                </button>
              </div>

              {fetchStatus && (
                <div
                  style={{
                    fontSize: '14px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: fetchStatus.type === 'success' ? '#e8f5e9' : '#fff3cd',
                    color: fetchStatus.type === 'success' ? '#1b5e20' : '#856404',
                    border: `1px solid ${fetchStatus.type === 'success' ? '#c8e6c9' : '#ffeeba'}`,
                  }}
                >
                  {fetchStatus.message}
                </div>
              )}

              {coverUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={coverUrl}
                    alt={title || 'Book cover preview'}
                    className="book-cover"
                    style={{ width: '60px' }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PLACEHOLDER_COVER_URL;
                    }}
                  />
                  <div style={{ fontSize: '14px', color: '#555' }}>
                    <strong>{title || 'Untitled Book'}</strong>
                    <div>{author || 'Enter author below'}</div>
                  </div>
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '12px 0' }} />

              <div className="form-group">
                <label>Book Title</label>
                <input
                  type="text"
                  placeholder="Auto-filled from ISBN or enter manually"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Author</label>
                <input
                  type="text"
                  placeholder="Auto-filled from ISBN or enter manually"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sell-form-col2">
              <div className="form-group">
                <label htmlFor="mrp" style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', display: 'block' }}>
                  Book MRP (₹)
                </label>
                <input
                  type="number"
                  id="mrp"
                  placeholder="Enter book's retail price"
                  value={mrp}
                  onChange={handleMrpChange}
                  disabled={!title.trim()}
                />
              </div>

              <select
                value={condition}
                onChange={handleConditionChange}
                required
                disabled={!hasValidMrp}
              >
                <option value="" disabled>Condition</option>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="acceptable">Acceptable</option>
              </select>

              <div className="form-group">
                <label>P2P Price (Suggested)</label>
                <input
                  type="text"
                  placeholder="Price (for P2P)"
                  value={p2pPrice ? `₹${p2pPrice}` : ''}
                  readOnly
                />
              </div>

              <div className="vendor-offer" id="vendor-offer-box">
                <div className="vendor-info">
                  <div className="vendor-avatar"><i className="fas fa-store"></i></div>
                  <div className="vendor-name">
                    <p>Vendor Offer</p>
                    <span>Standardized Rate</span>
                  </div>
                </div>
                <span className="vendor-price" id="vendor-offer-price">
                  {vendorPrice ? `₹${vendorPrice}` : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="sell-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSellToVendor}
            disabled={!vendorPrice || isSubmitting}
          >
            {isSubmitting ? 'Sending...' : 'Sell to Vendor'}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleListForStudents}
            disabled={!p2pPrice || isSubmitting}
          >
            {isSubmitting ? 'Listing...' : 'List for Students'}
          </button>
        </div>
      </div>
    </>
  );
}

export default SellPage;
