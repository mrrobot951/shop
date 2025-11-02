import React from 'react';
import ProductImage from './ProductImage';

export default function ProductCard({ product, userRole, onAddToCart }) {
  const isVendor = Array.isArray(userRole) ? userRole.includes('vendor') : userRole === 'vendor';

  const handleAdd = async () => {
    if (typeof window !== 'undefined') {
      const ok = window.confirm(`Add ${product.name} to cart?`);
      if (!ok) return;
    }
    onAddToCart && onAddToCart(product);
  };

  return (
    <div style={{
      border: '1px solid #ddd', borderRadius: 10, padding: '1rem',
      width: '200px', margin: '10px', textAlign: 'center',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
    }}>
      <ProductImage 
        src={product.image} 
        alt={product.name} 
        style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '6px' }} 
      />
      <h3>{product.name}</h3>
      <p>₹{product.price}</p>
      <button style={{
        padding: '0.5rem 1rem', background: isVendor ? '#9ca3af' : '#000', color: '#fff',
        border: 'none', borderRadius: '5px', marginTop: '0.5rem', cursor: isVendor ? 'not-allowed' : 'pointer'
      }} disabled={isVendor} onClick={handleAdd}>Add to Cart</button>
    </div>
  );
} 