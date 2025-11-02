import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';

export default function AdminDashboard() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const vendorsCollection = collection(db, 'vendors');
      const vendorsSnapshot = await getDocs(vendorsCollection);
      const vendorsList = vendorsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVendors(vendorsList);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveVendor = async (vendorId) => {
    try {
      await updateDoc(doc(db, 'vendors', vendorId), {
        status: 'approved'
      });
      await updateDoc(doc(db, 'users', vendorId), {
        status: 'approved'
      });
      fetchVendors(); // Refresh the list
      alert('Vendor approved successfully!');
    } catch (error) {
      console.error('Error approving vendor:', error);
      alert('Error approving vendor');
    }
  };

  const rejectVendor = async (vendorId) => {
    try {
      await updateDoc(doc(db, 'vendors', vendorId), {
        status: 'rejected'
      });
      await updateDoc(doc(db, 'users', vendorId), {
        status: 'rejected'
      });
      fetchVendors(); // Refresh the list
      alert('Vendor rejected');
    } catch (error) {
      console.error('Error rejecting vendor:', error);
      alert('Error rejecting vendor');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Loading vendors...</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>Admin Dashboard</h1>
      
      <div style={{ marginBottom: '2rem' }}>
        <h2>Vendor Registrations</h2>
        <p>Total vendors: {vendors.length}</p>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {vendors.map(vendor => (
          <div key={vendor.id} style={{
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '1.5rem',
            background: '#fff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
                  {vendor.businessName}
                </h3>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Email:</strong> {vendor.email}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Phone:</strong> {vendor.phone}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Location:</strong> {vendor.city}, {vendor.state} - {vendor.pincode}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Categories:</strong> {vendor.productCategories?.join(', ')}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Status:</strong> 
                  <span style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    marginLeft: '0.5rem',
                    background: vendor.status === 'approved' ? '#d4edda' : 
                               vendor.status === 'rejected' ? '#f8d7da' : '#fff3cd',
                    color: vendor.status === 'approved' ? '#155724' : 
                           vendor.status === 'rejected' ? '#721c24' : '#856404'
                  }}>
                    {vendor.status || 'pending'}
                  </span>
                </p>
              </div>
              
              {(!vendor.status || vendor.status === 'pending') && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => approveVendor(vendor.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => rejectVendor(vendor.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
            
            <div style={{ marginTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Store Description:</h4>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666', lineHeight: '1.5' }}>
                {vendor.storeDescription}
              </p>
              
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Address:</h4>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666', lineHeight: '1.5' }}>
                {vendor.storeAddress}
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <strong>Delivery Available:</strong> {
                    vendor.deliveryAvailable === 'home' ? 'Homedelivery' :
                    vendor.deliveryAvailable === 'self' ? 'Selftakeaway' :
                    vendor.deliveryAvailable === 'both' ? 'Both' :
                    vendor.deliveryAvailable ? 'Yes' : 'No'
                  }
                </div>
                <div>
                  <strong>COD Available:</strong> {vendor.codAvailable ? 'Yes' : 'No'}
                </div>
                <div>
                  <strong>Return Policy:</strong> {vendor.returnPolicy ? 'Yes' : 'No'}
                </div>
                <div>
                  <strong>Min Order Amount:</strong> ₹{vendor.minOrderAmount || 'None'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {vendors.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
          <h3>No vendor registrations found</h3>
          <p>Vendors will appear here once they register</p>
        </div>
      )}
    </div>
  );
} 