import { useState, useEffect } from 'react';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot } from 'firebase/firestore';

function SearchPage() {
  // ... (all the code at the top is perfect) ...
  const [searchQuery, setSearchQuery] = useState('');
  const [allListings, setAllListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { db, appId, loading: authLoading } = useAuth();

  useEffect(() => {
    // ... (this useEffect is perfect) ...
    if (authLoading) return;
    if (!db) {
      setError("Database connection not found.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/public-listings`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const allBooks = [];
      querySnapshot.forEach((doc) => {
        allBooks.push({ id: doc.id, ...doc.data() });
      });
      
      setAllListings(allBooks);
      setFilteredListings(allBooks);
      setIsLoading(false);
    }, (err) => {
      console.error("SearchPage: Error fetching public listings:", err);
      setError("Could not fetch book listings.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [db, appId, authLoading]);

  const handleSearch = (event) => {
    // ... (this search function is perfect) ...
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);

    if (query === '') {
      setFilteredListings(allListings);
    } else {
      const filtered = allListings.filter(book => 
        book.title.toLowerCase().includes(query) ||
        (book.author && book.author.toLowerCase().includes(query))
      );
      setFilteredListings(filtered);
    }
  };

  const renderContent = () => {
    // ... (this render function is perfect) ...
    if (isLoading) {
      return <div className="loader">Loading...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    if (filteredListings.length === 0) {
      return (
        <div className="error-msg">
          {allListings.length === 0 ? "No books have been listed yet." : "No books match your search."}
        </div>
      );
    }
    return (
      <div className="book-list">
        {filteredListings.map(book => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    );
  };

  return (
    <>
      <AppHeader title="Search Books" />
      <div className="screen-content">
        {/* ... (search bar and category grid are perfect) ... */}
        <form className="search-bar" onSubmit={(e) => e.preventDefault()}>
          <i className="fas fa-search"></i>
          <input 
            type="text" 
            placeholder="Search for books or authors"
            value={searchQuery}
            onChange={handleSearch}
          />
        </form>
        <div className="search-layout">
          <div className="search-col-1">
            <h3 className="section-title">Categories</h3>
            <div className="category-grid">
              <div className="category-btn">Textbooks</div>
              <div className="category-btn">Novels</div>
              <div className="category-btn secondary">Non Fiction</div>
              <div className="category-btn secondary">Fiction</div>
            </div>
          </div>
          <div className="search-col-2">
            {renderContent()}
          </div>
        </div>
      </div>
    </>
  );
}

// --- UPDATED BOOK CARD ---
// We are adding the Rating and modifying the Condition text
function BookCard({ book }) {
  const ratingNum = Number(book.rating) || 0;
  const condition = book.condition || '';
  
  // Create the text for the second line (Condition or Seller)
  let conditionText = `Sold by: ${book.sellerEmail}`;
  if (condition) {
    conditionText = `Condition: ${condition.charAt(0).toUpperCase() + condition.slice(1)}`;
  }

  return (
    <div className="book-card">
      <img src={book.coverUrl} alt={book.title} className="book-cover" />
      <div className="book-details">
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        
        {/* New line for Condition/Seller */}
        <p style={{fontSize: '14px', color: '#555', fontStyle: 'italic'}}>
          {conditionText}
        </p>

        <div className="book-meta" style={{marginTop: '8px'}}>
          {/* New block for Rating */}
          {ratingNum > 0 ? (
            <span className="book-rating">
              <i className="fas fa-star"></i> {ratingNum.toFixed(1)}
            </span>
          ) : (
            <span></span> // Empty span to keep price on the right
          )}
          <span className="book-price">₹{book.price}</span>
        </div>
      </div>
    </div>
  );
}

export default SearchPage;