import React from 'react';

export default function Home({ userRole }) {
  return (
    <section style={{ 
      padding: '2rem',
      textAlign: 'center',
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{ maxWidth: '800px' }}>
        <h2 style={{ 
          fontSize: '2.5rem', 
          marginBottom: '1rem',
          color: '#333'
        }}>
          Welcome to MultiVendor
        </h2>
        <p style={{ 
          fontSize: '1.2rem', 
          color: '#666',
          lineHeight: '1.6',
          marginBottom: '2rem'
        }}>
          Discover amazing products from trusted vendors all in one place. 
          Browse our extensive collection and find exactly what you're looking for.
        </p>
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button
            style={{
              padding: '1rem 2rem',
              background: '#1DB954',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(29, 185, 84, 0.3)',
              transition: 'transform 0.2s'
            }}
            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
            onClick={() => window.location.href = '/shop'}
          >
            Browse Products
          </button>
          {(() => {
            const hasVendorRole = Array.isArray(userRole) ? userRole.includes('vendor') : userRole === 'vendor';
            const hasCustomerRole = Array.isArray(userRole) ? userRole.includes('customer') : userRole === 'customer';
            
            if (hasVendorRole) {
              return (
                <button
                  style={{
                    padding: '1rem 2rem',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                  onClick={() => window.location.href = '/vendor'}
                >
                  Vendor Dashboard
                </button>
              );
            } else {
              return (
                <button
                  style={{
                    padding: '1rem 2rem',
                    background: '#f59e0b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                  onClick={() => window.location.href = '/vendor-signup'}
                >
                  Become a Vendor
                </button>
              );
            }
          })()}
        </div>
      </div>
    </section>
  );
} 