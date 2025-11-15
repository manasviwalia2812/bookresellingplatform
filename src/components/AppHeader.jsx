import { Link } from 'react-router-dom';

function AppHeader({ title }) {
  return (
    <header className="app-header">
      <Link to="/home"><i className="fas fa-arrow-left"></i></Link>
      <h2>{title}</h2>
    </header>
  );
}

export default AppHeader;