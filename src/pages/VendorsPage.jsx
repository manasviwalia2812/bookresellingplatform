import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, onSnapshot } from 'firebase/firestore';

function VendorsPage() {
  const [allVendors, setAllVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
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
    const collectionPath = `artifacts/${appId}/public-vendors`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const vendorsList = [];
        querySnapshot.forEach((docSnap) => {
          vendorsList.push({
            id: docSnap.id,
            ...docSnap.data(),
          });
        });

        setAllVendors(vendorsList);
        setFilteredVendors(vendorsList);
        setIsLoading(false);
      },
      (err) => {
        console.error('VendorsPage: Error fetching vendors:', err);
        setError('Could not fetch vendor list.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, appId, authLoading]);

  const handleSearch = (event) => {
    const queryStr = event.target.value.toLowerCase();
    setSearchQuery(queryStr);

    if (queryStr === '') {
      setFilteredVendors(allVendors);
    } else {
      const filtered = allVendors.filter(
        (vendor) =>
          (vendor.name || '').toLowerCase().includes(queryStr) ||
          (vendor.locality || '').toLowerCase().includes(queryStr)
      );
      setFilteredVendors(filtered);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="loader">Loading vendors...</div>;
    }
    if (error) {
      return <div className="error-msg">{error}</div>;
    }
    if (filteredVendors.length === 0) {
      return (
        <div className="vendor-card" style={{ textAlign: 'center' }}>
          <p style={{ justifyContent: 'center' }}>No vendors found.</p>
        </div>
      );
    }
    return (
      <div className="vendor-list-container">
        {filteredVendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    );
  };

  return (
    <>
      <AppHeader title="Nearby Vendors" />
      <div className="screen-content">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
          <Link to="/vendor-dashboard" className="btn btn-outline" style={{ width: 'auto', padding: '10px 16px', fontSize: '14px' }}>
            Vendor Offers Dashboard
          </Link>
        </div>

        <div className="search-bar" style={{ marginBottom: '24px' }}>
          <i className="fas fa-search"></i>
          <input
            type="text"
            id="vendor-search-input"
            placeholder="Search vendors by name or locality"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>

        {renderContent()}
      </div>
    </>
  );
}

function VendorCard({ vendor }) {
  const ratingNum = Number(vendor.rating) || 0;
  const distanceNum = Number(vendor.distance_km) || 0;

  return (
    <div className="vendor-card-full">
      <div className="vendor-card-header">
        <h3>{vendor.name}</h3>
        <span className="vendor-rating">
          <i className="fas fa-star"></i> {ratingNum.toFixed(1)}
        </span>
      </div>
      <p className="vendor-meta">
        <span>
          <i className="fas fa-tag"></i> {vendor.type}
        </span>
        <span>
          <i className="fas fa-map-marker-alt"></i> {vendor.locality}
        </span>
      </p>
      <div className="vendor-distance">{distanceNum} km away</div>
    </div>
  );
}

export default VendorsPage;
