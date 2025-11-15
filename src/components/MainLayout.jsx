import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

function MainLayout() {
  return (
    // This container wraps all main pages.
    // Your CSS media query looks for this class.
    <div className="app-container">
      
      {/* This renders your page (e.g., HomePage) */}
      <Outlet /> 
      
      {/* This adds the nav INSIDE the container */}
      <BottomNav />
    </div>
  );
}

export default MainLayout;