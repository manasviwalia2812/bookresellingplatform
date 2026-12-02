import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { PLACEHOLDER_COVER_URL } from '../utils/openLibrary';

const CATEGORIES = ['Textbooks', 'Novels', 'Non Fiction', 'Fiction'];

function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [allListings, setAllListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { db, appId, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!db) {
      setError('Database connection not found.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/public-listings`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const allBooks = [];
        querySnapshot.forEach((docSnap) => {
          allBooks.push({ id: docSnap.id, ...docSnap.data() });
        });
        allBooks.sort((a, b) => {
          const timeA = a.listedAt || a.id;
          const timeB = b.listedAt || b.id;
          return timeB > timeA ? 1 : -1;
        });
        setAllListings(allBooks);
        setIsLoading(false);
      },
      (err) => {
        console.error('SearchPage: Error fetching public listings:', err);
        setError('Could not fetch book listings.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, appId, authLoading]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allListings.filter((book) => {
      const matchesCategory =
        !selectedCategory ||
        (book.category || '').toLowerCase() === selectedCategory.toLowerCase();

      const matchesQuery =
        !q ||
        (book.title || '').toLowerCase().includes(q) ||
        (book.author || '').toLowerCase().includes(q) ||
        (book.isbn || '').toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [allListings, searchQuery, selectedCategory]);

  const handleCategoryToggle = (category) => {
    setSelectedCategory((prev) => (prev === category ? '' : category));
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    if (filteredListings.length === 0) {
      return (
        <div className="vendor-card" style={{ textAlign: 'center', padding: '24px' }}>
          <p style={{ justifyContent: 'center', marginBottom: '12px' }}>
            {allListings.length === 0
              ? 'No books have been listed yet.'
              : 'No books match your search.'}
          </p>
          {allListings.length === 0 && (
            <Link to="/sell" className="btn btn-primary" style={{ maxWidth: '220px', margin: '0 auto' }}>
              List a Book
            </Link>
          )}
        </div>
      );
    }
    return (
      <div className="book-list">
        {filteredListings.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    );
  };

  return (
    <>
      <AppHeader title="Search Books" />
      <div className="screen-content">
        <form className="search-bar" onSubmit={(e) => e.preventDefault()}>
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by title, author, or ISBN"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        <div className="search-layout">
          <div className="search-col-1">
            <h3 className="section-title">Categories</h3>
            <div className="category-grid">
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryToggle(category)}
                    className={`category-btn ${isSelected ? '' : 'secondary'}`}
                    style={{ border: 'none' }}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="search-col-2">{renderContent()}</div>
        </div>
      </div>
    </>
  );
}

function BookCard({ book }) {
  const ratingNum = Number(book.rating) || 0;
  const condition = book.condition || '';
  const conditionText = condition
    ? `Condition: ${condition.charAt(0).toUpperCase() + condition.slice(1)}`
    : '';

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
        {book.sellerEmail && (
          <p style={{ fontSize: '13px', color: '#777' }}>
            Seller: {book.sellerEmail}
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
      </div>
    </div>
  );
}

export default SearchPage;
