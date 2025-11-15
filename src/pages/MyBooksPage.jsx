import { useState, useEffect } from 'react';
import AppHeader from '../components/AppHeader';

function MyBooksPage() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. SIMULATE USER'S LIBRARY
  const myBookISBNs = [
    '9781593279288', // Python Crash Course
    '9780449214923', // Think and Grow Rich
    '9780743273565', // The Great Gatsby
    '9780307887894'  // The Lean Startup
  ];

  // 2. FETCH BOOK DATA FROM API
  useEffect(() => {
    async function fetchMyBooks() {
      setIsLoading(true);
      setError(null);

      const bibkeys = myBookISBNs.map(isbn => `ISBN:${isbn}`).join(',');
      const url = `https://openlibrary.org/api/books?bibkeys=${bibkeys}&format=json&jscmd=data`;
      
      const headers = new Headers({
        "User-Agent": "BookLoopProject/1.0 (soham.rashi.manasvi@muj.edu.in)"
      });
      const options = { method: 'GET', headers: headers };

      try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        
        // Convert data object to an array
        setBooks(Object.values(data));

      } catch (err) {
        console.error('Error fetching my books:', err);
        setError('Could not load your books.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchMyBooks();
  }, []); // Empty array [] means this runs once when the component mounts

  // 3. Helper function to render content
  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading your books...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    return (
      <div className="book-list my-books-list">
        {books.map(book => (
          <BookCard key={book.key || book.title} book={book} />
        ))}
      </div>
    );
  };

  return (
    // The <div className="app-container"> is REMOVED
    // We use a Fragment (<>) instead
    <>
      <AppHeader title="My Books" />
      <div className="screen-content">
        {renderContent()}
      </div>
      {/* BottomNav is added by MainLayout */}
    </>
  );
}

// Sub-component for a clean list
function BookCard({ book }) {
  const title = book.title;
  const author = book.authors ? book.authors[0].name : "Unknown Author";
  const coverUrl = book.cover 
    ? book.cover.medium 
    : 'https://via.placeholder.com/60x90.png?text=No+Cover';
  
  return (
    <div className="book-card">
      <img src={coverUrl} alt={title} className="book-cover" />
      <div className="book-details">
        <h3>{title}</h3>
        <p>{author}</p>
      </div>
    </div>
  );
}

export default MyBooksPage;