import React, { useState } from 'react';
import CategorySection from '../components/CategorySection';
import Testimonials from '../components/Testimonials';
import ProductCard from '../components/ProductCard';

  const products = [
    { id: 1, name: "Smartphone", price: 15999, image: "https://picsum.photos/150/150?random=1", category: "Electronics" },
    { id: 2, name: "Sneakers", price: 3999, image: "https://picsum.photos/150/150?random=2", category: "Fashion" },
    { id: 3, name: "T-Shirt", price: 799, image: "https://picsum.photos/150/150?random=3", category: "Fashion" },
    { id: 4, name: "Laptop", price: 69999, image: "https://picsum.photos/150/150?random=4", category: "Electronics" },
    { id: 5, name: "Headphones", price: 2499, image: "https://picsum.photos/150/150?random=5", category: "Electronics" },
    { id: 6, name: "Watch", price: 8999, image: "https://picsum.photos/150/150?random=6", category: "Fashion" },
    { id: 7, name: "Backpack", price: 1499, image: "https://picsum.photos/150/150?random=7", category: "Fashion" },
    { id: 8, name: "Tablet", price: 29999, image: "https://picsum.photos/150/150?random=8", category: "Electronics" },
  ];

export default function Shop({ userRole }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Electronics", "Fashion", "Home", "Sports"];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product) => {
    alert(`${product.name} added to cart ✅`);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Hero Section for Shop */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '4rem 2rem',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>
          Shop Our Products
        </h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '2rem' }}>
          Discover amazing products from trusted vendors
        </p>
        
        {/* Search Bar */}
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                padding: '1rem 1.5rem',
                width: '300px',
                borderRadius: '50px',
                border: 'none',
                fontSize: '1rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            />
            <button
              style={{
                padding: '1rem 2rem',
                background: '#1DB954',
                color: '#fff',
                border: 'none',
                borderRadius: '50px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '1rem',
                boxShadow: '0 4px 12px rgba(29, 185, 84, 0.3)',
                transition: 'transform 0.2s'
              }}
              onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ padding: '2rem', background: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#333' }}>
            Filter by Category
          </h3>
          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            justifyContent: 'center', 
            flexWrap: 'wrap' 
          }}>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: selectedCategory === category ? '#1DB954' : '#f8f9fa',
                  color: selectedCategory === category ? 'white' : '#333',
                  border: '2px solid #1DB954',
                  borderRadius: '25px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <section style={{ 
        padding: '3rem 2rem', 
        maxWidth: '1200px', 
        margin: '0 auto' 
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ 
            fontSize: '2.5rem', 
            color: '#333', 
            marginBottom: '1rem',
            fontWeight: 'bold'
          }}>
            Featured Products
          </h2>
          <p style={{ 
            fontSize: '1.1rem', 
            color: '#666',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Discover our handpicked selection of premium products from trusted vendors
          </p>
        </div>
        
        {filteredProducts.length > 0 ? (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '2rem',
            padding: '0 1rem'
          }}>
            {filteredProducts.map(p => (
              <ProductCard 
                key={p.id} 
                product={p} 
                userRole={userRole} 
                onAddToCart={handleAddToCart} 
              />
            ))}
          </div>
        ) : (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ color: '#666', marginBottom: '1rem' }}>No products found</h3>
            <p style={{ color: '#888' }}>
              Try adjusting your search terms or category filter
            </p>
          </div>
        )}
      </section>

      {/* Category Section */}
      <CategorySection />
      
      {/* Testimonials */}
      <Testimonials />
    </div>
  );
} 