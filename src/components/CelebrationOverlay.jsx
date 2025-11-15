import React from 'react';
import './CelebrationOverlay.css'; // We will create this CSS file next

function CelebrationOverlay({ onClose }) {
  return (
    <div className="celebration-overlay">
      <div className="celebration-modal">
        {/* These divs are for the fireworks */}
        <div className="firework"></div>
        <div className="firework"></div>
        <div className="firework"></div>
        
        <h2>Woohoo!</h2>
        <p>You have accepted the offer. The student will be notified to bring the book to your shop.</p>
        <button className="btn btn-primary" onClick={onClose}>
          Awesome!
        </button>
      </div>
    </div>
  );
}

export default CelebrationOverlay;