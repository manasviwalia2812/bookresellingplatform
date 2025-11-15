import { NavLink } from 'react-router-dom';

function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/home" className="nav-item">
        <i className="fas fa-home"></i>
      </NavLink>
      <NavLink to="/search" className="nav-item">
        <i className="fas fa-search"></i>
      </NavLink>
      <NavLink to="/sell" className="nav-item">
        <i className="fas fa-plus-circle"></i>
      </NavLink>
      <NavLink to="/vendors" className="nav-item">
        <i className="fas fa-store"></i>
      </NavLink>
      <NavLink to="/my-books" className="nav-item">
        <i className="fas fa-book-open"></i>
      </NavLink>
    </nav>
  );
}

export default BottomNav;