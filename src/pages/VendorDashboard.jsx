import React, { useState, useRef } from 'react';
import { auth, db, storage } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function VendorDashboard({ userRole }) {
  const isVendor = userRole === 'vendor';

  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productImage, setProductImage] = useState('');
  const [productImagePreview, setProductImagePreview] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Handle image upload from file or camera
  const handleImageSelect = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setImageUploading(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to Firebase Storage
      const user = auth.currentUser;
      if (!user) {
        alert('You must be logged in to upload images');
        return;
      }

      const fileName = `products/${user.uid}/${Date.now()}_${file.name}`;
      const imageRef = storageRef(storage, fileName);
      
      await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(imageRef);
      
      setProductImage(downloadURL);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
      setProductImagePreview('');
    } finally {
      setImageUploading(false);
    }
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageSelect(file);
    }
  };

  // Trigger file input (for gallery)
  const handleSelectFromGallery = () => {
    fileInputRef.current?.click();
  };

  // Trigger camera input
  const handleTakePhoto = () => {
    cameraInputRef.current?.click();
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setProductImage('');
    setProductImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // Handle product upload
  const handleUpload = async () => {
    if (!productName.trim()) {
      alert('Please enter a product name');
      return;
    }

    if (!productPrice || parseFloat(productPrice) <= 0) {
      alert('Please enter a valid price');
      return;
    }

    if (!productImage) {
      alert('Please upload a product image');
      return;
    }

    const ok = window.confirm(`Upload "${productName}" for ₹${productPrice}?`);
    if (!ok) return;

    const user = auth.currentUser;
    if (!user) {
      alert('You must be logged in to upload products');
      return;
    }

    setUploading(true);
    try {
      // Add product to Firestore
      const productData = {
        name: productName,
        price: parseFloat(productPrice),
        image: productImage,
        vendorId: user.uid,
        createdAt: new Date(),
        status: 'active'
      };

      // Add to vendors/{vendorId}/products collection
      await addDoc(collection(db, 'vendors', user.uid, 'products'), productData);

      alert('Product uploaded successfully! ✅');
      
      // Reset form
      setProductName('');
      setProductPrice('');
      setProductImage('');
      setProductImagePreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    } catch (error) {
      console.error('Error uploading product:', error);
      alert('Failed to upload product. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '6px',
    border: '1px solid #ccc',
    fontSize: '1rem',
    boxSizing: 'border-box',
    marginBottom: '12px'
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 800, margin: '2rem auto' }}>
      <h2 style={{ marginBottom: '0.5rem', color: '#333' }}>Vendor Dashboard</h2>
      <p style={{ color: '#666', marginBottom: '2rem' }}>Upload and manage your products here.</p>
      
      <div style={{ padding: '24px', background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', border: '1px solid #e5e7eb' }}>
        <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Upload New Product</h3>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            Product Name *
          </label>
          <input
            type="text"
            placeholder="Enter product name"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            style={inputStyle}
            disabled={!isVendor || uploading}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            Price (₹) *
          </label>
          <input
            type="number"
            placeholder="Enter product price"
            value={productPrice}
            onChange={(e) => setProductPrice(e.target.value)}
            style={inputStyle}
            min="0"
            step="0.01"
            disabled={!isVendor || uploading}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            Product Image *
          </label>
          
          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            disabled={!isVendor || uploading}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            disabled={!isVendor || uploading}
          />

          {/* Preview and upload buttons */}
          {productImagePreview || productImage ? (
            <div style={{ marginBottom: '1rem' }}>
              <div style={{
                position: 'relative',
                display: 'inline-block',
                marginBottom: '0.5rem'
              }}>
                <img
                  src={productImagePreview || productImage}
                  alt="Product preview"
                  style={{
                    width: '200px',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '2px solid #ddd'
                  }}
                />
                {!imageUploading && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={uploading}
                    style={{
                      position: 'absolute',
                      top: '-8px',
                      right: '-8px',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      cursor: uploading ? 'not-allowed' : 'pointer',
                      fontSize: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
              {imageUploading && (
                <div style={{ color: '#666', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  Uploading image... ⏳
                </div>
              )}
              {productImage && !imageUploading && (
                <div style={{ color: '#22c55e', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  ✅ Image uploaded successfully
                </div>
              )}
            </div>
          ) : (
            <div style={{
              border: '2px dashed #ddd',
              borderRadius: '8px',
              padding: '2rem',
              textAlign: 'center',
              background: '#f9fafb',
              marginBottom: '0.5rem'
            }}>
              <div style={{ marginBottom: '1rem', color: '#666' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ margin: '0 auto' }}>
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleSelectFromGallery}
                  disabled={!isVendor || imageUploading || uploading}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: isVendor && !imageUploading && !uploading ? '#1DB954' : '#9ca3af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: isVendor && !imageUploading && !uploading ? 'pointer' : 'not-allowed',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    opacity: imageUploading || uploading ? 0.6 : 1
                  }}
                >
                  📁 Choose from Gallery
                </button>
                <button
                  type="button"
                  onClick={handleTakePhoto}
                  disabled={!isVendor || imageUploading || uploading}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: isVendor && !imageUploading && !uploading ? '#4285F4' : '#9ca3af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: isVendor && !imageUploading && !uploading ? 'pointer' : 'not-allowed',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    opacity: imageUploading || uploading ? 0.6 : 1
                  }}
                >
                  📷 Take Photo
                </button>
              </div>
              <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#999' }}>
                Supported: JPG, PNG, GIF (Max 5MB)
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={!isVendor || uploading || imageUploading || !productName || !productPrice || !productImage}
          style={{
            background: (isVendor && !uploading && !imageUploading && productName && productPrice && productImage) 
              ? '#1DB954' 
              : '#9ca3af',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '0.75rem 1.5rem',
            fontWeight: '600',
            cursor: (isVendor && !uploading && !imageUploading && productName && productPrice && productImage) 
              ? 'pointer' 
              : 'not-allowed',
            width: '100%',
            fontSize: '1rem',
            transition: 'all 0.2s ease'
          }}
        >
          {uploading ? 'Uploading Product... ⏳' : 'Upload Product'}
        </button>
      </div>
    </div>
  );
} 