import { useState, useEffect } from 'react';
import AppHeader from '../components/AppHeader';
import { fetchBookByIsbn, PLACEHOLDER_COVER_URL } from '../utils/openLibrary';

const MY_BOOK_ISBNS = [
  '9781593279288', // Python Crash Course
  '9780449214923', // Think and Grow Rich
  '9780743273565', // The Great Gatsby
  '9780307887894', // The Lean Startup
];

function MyBooksPage() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchMyBooks() {
      setIsLoading(true);
      setError(null);

      try {
        const results = await Promise.all(
          MY_BOOK_ISBNS.map((isbn) => fetchBookByIsbn(isbn).catch(() => null))
        );
        const loadedBooks = results.filter((book) => book && book.title);

        if (!isMounted) return;

        if (loadedBooks.length === 0) {
          setError('Could not load your books.');
        } else {
          setBooks(loadedBooks);
        }
      } catch (err) {
        console.error('Error fetching my books:', err);
        if (isMounted) {
          setError('Could not load your books.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchMyBooks();

    return () => {
      isMounted = false;
    };
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading your books...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    return (
      <div className="book-list my-books-list">
        {books.map((book) => (
          <BookCard key={book.isbn || book.title} book={book} />
        ))}
      </div>
    );
  };

  return (
    <>
      <AppHeader title="My Books" />
      <div className="screen-content">
        {renderContent()}
      </div>
    </>
  );
}

function BookCard({ book }) {
  const title = book.title;
  const author = book.author || 'Unknown Author';
  const coverUrl = book.coverUrl || PLACEHOLDER_COVER_URL;

  return (
    <div className="book-card">
      <img
        src={coverUrl}
        alt={title}
        className="book-cover"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = PLACEHOLDER_COVER_URL;
        }}
      />
      <div className="book-details">
        <h3>{title}</h3>
        <p>{author}</p>
        {book.isbn && (
          <p style={{ fontSize: '13px', color: '#888' }}>ISBN: {book.isbn}</p>
        )}
      </div>
    </div>
  );
}

export default MyBooksPage;
