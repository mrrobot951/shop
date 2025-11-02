import React, { useState, useRef } from 'react';
import { auth, db, storage, mapFirestoreError, addRoleToUser } from '../firebase';
import { createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, fetchSignInMethodsForEmail } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { testFirebaseAuth, validateEmail, validatePassword } from '../utils/debug';

export default function VendorSignup() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Account Information
  const [ShopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Shop & Address Details
  const [country, setCountry] = useState('India');
  const [storeAddress, setStoreAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [pincodeError, setPincodeError] = useState('');
  const [cityError, setCityError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [deliveryAvailable, setDeliveryAvailable] = useState('home'); // 'home', 'self', or 'both'
  
  // Store & Product Info
  const [storeLogo, setStoreLogo] = useState('');
  const [storeLogoPreview, setStoreLogoPreview] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [storeDescription, setStoreDescription] = useState('');
  const [productCategories, setProductCategories] = useState([]);
  const [is24Hours, setIs24Hours] = useState(false);
  const [openingTime, setOpeningTime] = useState('09:00');
  const [closingTime, setClosingTime] = useState('18:00');
  
  // Preferences & Policies
  const [returnPolicy, setReturnPolicy] = useState(false);
  const [returnConditions, setReturnConditions] = useState('');
  const [codAvailable, setCodAvailable] = useState(false);
  const [preferredPayment, setPreferredPayment] = useState('');

  const categories = [
    'Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 
    'Beauty', 'Automotive', 'Food & Beverages', 'Health', 'Toys'
  ];

  const paymentMethods = [
    'Bank Transfer', 'UPI', 'Credit/Debit Card', 'Digital Wallets', 'Cash'
  ];

  // Generate time options (30-minute intervals)
  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time24 = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const time12 = `${hour12}:${String(minute).padStart(2, '0')} ${ampm}`;
        times.push({ value: time24, label: time12 });
      }
    }
    return times;
  };

  const timeOptions = generateTimeOptions();

  // Get operating hours display value
  const getOperatingHours = () => {
    if (is24Hours) {
      return '24 Hours Open';
    }
    const openTime = timeOptions.find(t => t.value === openingTime)?.label || openingTime;
    const closeTime = timeOptions.find(t => t.value === closingTime)?.label || closingTime;
    return `${openTime} - ${closeTime}`;
  };

  // Indian States and Cities Data
  const indianStatesCities = {
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Tirupati', 'Kurnool', 'Rajahmundry', 'Kakinada', 'Kadapa', 'Anantapur'],
    'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Along', 'Tezu', 'Bomdila', 'Khonsa', 'Daporijo'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Karimganj', 'Sivasagar', 'Goalpara'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Arrah', 'Begusarai', 'Katihar', 'Munger'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajgarh', 'Raigarh', 'Jagdalpur', 'Ambikapur', 'Dhamtari'],
    'Goa': ['Panaji', 'Vasco da Gama', 'Margao', 'Mapusa', 'Ponda', 'Mormugao', 'Bicholim', 'Curchorem', 'Cuncolim', 'Canacona'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh', 'Gandhidham', 'Anand'],
    'Haryana': ['Faridabad', 'Gurgaon', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Panchkula'],
    'Himachal Pradesh': ['Shimla', 'Mandi', 'Solan', 'Dharamshala', 'Kullu', 'Chamba', 'Palampur', 'Una', 'Hamirpur', 'Nahan'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Deoghar', 'Giridih', 'Phusro', 'Adityapur', 'Chatra'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belagavi', 'Gulbarga', 'Davangere', 'Bellary', 'Bijapur', 'Raichur'],
    'Kerala': ['Kochi', 'Trivandrum', 'Kozhikode', 'Thrissur', 'Malappuram', 'Kannur', 'Kollam', 'Alappuzha', 'Palakkad', 'Kottayam'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur', 'Ujjain', 'Raipur', 'Satna', 'Ratlam', 'Rewa', 'Murwara'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Amravati', 'Kolhapur', 'Nanded'],
    'Manipur': ['Imphal', 'Thoubal', 'Kakching', 'Lilong', 'Mayang Imphal', 'Yairipok', 'Moirang', 'Churachandpur', 'Bishnupur', 'Ukhrul'],
    'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongpoh', 'Nongstoin', 'Cherrapunji', 'Mairang', 'Williamnagar', 'Baghmara', 'Resubelpara'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Saiha', 'Kolasib', 'Serchhip', 'Lawngtlai', 'Mamit', 'Hnahthial', 'Khawzawl'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Mon', 'Zunheboto', 'Phek', 'Kiphire', 'Longleng'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Baleshwar', 'Baripada', 'Bhadrak', 'Balangir'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Pathankot', 'Hoshiarpur', 'Batala', 'Moga', 'Abohar'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Sikar', 'Bharatpur'],
    'Sikkim': ['Gangtok', 'Namchi', 'Mangan', 'Gyalshing', 'Singtam', 'Rangpo', 'Jorethang', 'Ravangla', 'Pakyong', 'Soreng'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Dindigul'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Ramagundam', 'Khammam', 'Mahbubnagar', 'Mancherial', 'Nalgonda', 'Adilabad'],
    'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailasahar', 'Belonia', 'Khowai', 'Teliamura', 'Ambassa', 'Sabroom', 'Bishalgarh'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Ramnagar', 'Pithoragarh', 'Srinagar'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Baharampur', 'Habra', 'Kharagpur']
  };

  // Get all states sorted alphabetically
  const allStates = Object.keys(indianStatesCities).sort();

  // Get cities for selected state
  const getCitiesForState = (selectedState) => {
    return selectedState && indianStatesCities[selectedState] 
      ? indianStatesCities[selectedState].sort() 
      : [];
  };

  // Filter states based on search
  const filteredStates = allStates.filter(s => 
    s.toLowerCase().includes(stateSearch.toLowerCase())
  );

  // Filter cities based on search and state
  const filteredCities = state 
    ? getCitiesForState(state).filter(c => 
        c.toLowerCase().includes(citySearch.toLowerCase())
      )
    : [];

  // Validate phone number based on country
  const validatePhone = (value, selectedCountry = country) => {
    setPhone(value);
    if (!value) {
      setPhoneError('');
      return;
    }

    // Remove all non-digit characters except + for validation
    const cleanedPhone = value.replace(/[^\d+]/g, '');

    if (selectedCountry === 'India') {
      // India: 10 digits, may start with +91, 91, or 0, or just 10 digits
      // Remove +91, 91, or leading 0 if present
      let phoneDigits = cleanedPhone.replace(/^\+91|^91|^0/, '');
      
      // Should have exactly 10 digits
      if (!/^\d{10}$/.test(phoneDigits)) {
        if (phoneDigits.length < 10) {
          setPhoneError('Indian phone number must have 10 digits');
        } else if (phoneDigits.length > 10) {
          setPhoneError('Indian phone number should not exceed 10 digits');
        } else {
          setPhoneError('Please enter a valid Indian phone number');
        }
        return;
      }
      
      // First digit should be 6-9 for mobile numbers
      if (!/^[6-9]/.test(phoneDigits)) {
        setPhoneError('Indian mobile number should start with 6, 7, 8, or 9');
        return;
      }
    } else {
      // International: 7-15 digits, may include country code with +
      // Minimum 7 digits, maximum 15 digits (with country code)
      if (!/^\+?\d{7,15}$/.test(cleanedPhone)) {
        if (cleanedPhone.length < 7) {
          setPhoneError('Phone number must have at least 7 digits');
        } else if (cleanedPhone.length > 15) {
          setPhoneError('Phone number should not exceed 15 digits');
        } else {
          setPhoneError('Please enter a valid phone number with country code (e.g., +1234567890)');
        }
        return;
      }
    }
    setPhoneError('');
  };

  // Validate pincode based on country
  const validatePincode = (value) => {
    setPincode(value);
    if (!value) {
      setPincodeError('');
      return;
    }

    if (country === 'India') {
      // India: 6 digits only
      if (!/^\d{6}$/.test(value)) {
        setPincodeError('Indian pincode must be exactly 6 digits');
        return;
      }
    } else {
      // International: 5 or more alphanumeric characters (US, UK, CA, etc.)
      if (!/^[A-Za-z0-9\s-]{5,}$/.test(value)) {
        setPincodeError('Please enter a valid ZIP/postal code');
        return;
      }
    }
    setPincodeError('');
  };

  // Handle state selection
  const handleStateSelect = (selectedState) => {
    setState(selectedState);
    setStateSearch(selectedState);
    setCity(''); // Clear city when state changes
    setCitySearch('');
    setCityError('');
    setShowStateDropdown(false);
  };

  // Handle city selection
  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity);
    setCitySearch(selectedCity);
    setCityError('');
    setShowCityDropdown(false);
  };

  // Validate city belongs to state
  const validateCity = () => {
    if (!city || !state) {
      setCityError('');
      return;
    }

    const citiesForState = getCitiesForState(state);
    if (!citiesForState.includes(city)) {
      setCityError(`City must belong to ${state}`);
    } else {
      setCityError('');
    }
  };

  const validateStep1 = () => {
    // Check if all required fields are filled
    if (!ShopName || !email || !phone || !password || !confirmPassword) {
      return false;
    }
    
    // Check if passwords match
    if (password !== confirmPassword) {
      return false;
    }
    
    // Check if password meets Firebase requirements (minimum 6 characters)
    if (password.length < 6) {
      return false;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return false;
    }
    
    // Check phone validation (will validate based on country when selected, but also check format)
    if (phoneError) {
      return false;
    }
    
    // Basic phone validation - check if phone has at least some digits
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      return false;
    }
    
    return true;
  };

  const validateStep2 = () => {
    // Check if all required fields are filled
    if (!storeAddress || !pincode || !city || !state || !country) {
      return false;
    }
    // Check pincode validation
    if (pincodeError) {
      return false;
    }
    // Check city validation
    if (cityError) {
      return false;
    }
    // Validate pincode format
    if (country === 'India' && !/^\d{6}$/.test(pincode)) {
      return false;
    }
    if (country !== 'India' && !/^[A-Za-z0-9\s-]{5,}$/.test(pincode)) {
      return false;
    }
    // Validate city belongs to state
    const citiesForState = getCitiesForState(state);
    if (!citiesForState.includes(city)) {
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    return storeDescription && productCategories.length > 0;
  };

  const handleCategoryToggle = (category) => {
    setProductCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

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

    setLogoUploading(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoreLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to Firebase Storage
      const fileName = `vendor-logos/${Date.now()}_${file.name}`;
      const imageRef = storageRef(storage, fileName);
      
      await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(imageRef);
      
      setStoreLogo(downloadURL);
      alert('Image uploaded successfully! ✅');
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
      setStoreLogoPreview('');
    } finally {
      setLogoUploading(false);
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
    setStoreLogo('');
    setStoreLogoPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleDebugTest = async () => {
    console.log('Running Firebase Auth debug test...');
    const result = await testFirebaseAuth();
    if (result.success) {
      alert('✅ Firebase Authentication is working correctly!');
    } else {
      alert(`❌ Firebase Authentication test failed: ${result.message}`);
    }
  };

  const handleSignup = async () => {
    // Detailed validation with specific error messages
    if (!validateStep1()) {
      if (!ShopName || !email || !phone || !password || !confirmPassword) {
        alert('Please fill in all required fields in Step 1');
        return;
      }
      if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Please enter a valid email address');
        return;
      }
      if (phoneError) {
        alert(`Phone number validation error: ${phoneError}`);
        return;
      }
      return;
    }
    
    if (!validateStep2()) {
      if (!storeAddress || !pincode || !city || !state || !country) {
        alert('Please fill in all required fields in Step 2 (Address details)');
      } else if (pincodeError) {
        alert(`Pincode validation error: ${pincodeError}`);
      } else if (cityError) {
        alert(`City validation error: ${cityError}`);
      } else {
        alert('Please check your address details. Pincode and city must be valid.');
      }
      return;
    }
    
    if (!validateStep3()) {
      alert('Please fill in all required fields in Step 3 (Store description and categories)');
      return;
    }

    setLoading(true);
    try {
      console.log('Starting vendor signup process...');
      console.log('Form data:', { ShopName, email, phone, password: password ? '***' : 'empty' });

      // Ask Firebase Auth whether this email already has sign-in methods
      const methods = await fetchSignInMethodsForEmail(auth, email);
      const emailExists = methods && methods.length > 0;

      if (emailExists) {
        // Email exists; sign in to add vendor role to existing account
        try {
          const result = await signInWithEmailAndPassword(auth, email, password);

          const vendorData = {
            ShopName,
            email,
            phone,
            country,
            storeAddress,
            pincode,
            city,
            state,
            deliveryAvailable,
            storeLogo,
            storeDescription,
            productCategories,
            operatingHours: getOperatingHours(),
            returnPolicy,
            returnConditions,
            codAvailable,
            preferredPayment,
            status: 'pending'
          };

          // Add vendor role to existing user (can be customer, vendor, or both)
          const roleResult = await addRoleToUser(result.user.uid, 'vendor', vendorData);

          if (roleResult.success) {
            // Check if vendor profile already exists
            const vendorDocRef = doc(db, 'vendors', result.user.uid);
            const vendorDoc = await getDoc(vendorDocRef);
            
            if (vendorDoc.exists()) {
              // Update existing vendor profile
              await updateDoc(vendorDocRef, {
                ...vendorData,
                updatedAt: new Date()
              });
              alert('Vendor profile updated! Your account now has both customer and vendor access. ✅');
            } else {
              // Create new vendor profile
              await setDoc(vendorDocRef, {
                ...vendorData,
                ownerId: result.user.uid,
                createdAt: new Date()
              });
              alert('Vendor role added to your account! You can now use the same email for both shopping and selling. Your vendor profile is pending approval. ✅');
            }
            window.location.href = '/';
          } else {
            alert('Failed to add vendor role. Please try again.');
          }
        } catch (signInErr) {
          if (signInErr.code === 'auth/wrong-password') {
            alert('The password you entered is incorrect. Please use the same password you used for your customer account to add vendor access.');
          } else if (signInErr.code === 'auth/user-not-found') {
            alert('No account found with this email. Please create a new account.');
          } else {
            alert('Error signing in: ' + signInErr.message);
          }
        }
      } else {
        // Create new user first
        console.log('Creating new user account...');
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: ShopName });

        const vendorData = {
          role: 'vendor',
          ShopName,
          email,
          phone,
          country,
          storeAddress,
          pincode,
          city,
          state,
          deliveryAvailable,
          storeLogo,
          storeDescription,
          productCategories,
          operatingHours: getOperatingHours(),
          returnPolicy,
          returnConditions,
          codAvailable,
          preferredPayment,
          createdAt: new Date(),
          status: 'pending'
        };

        // Check if user doc already exists (shouldn't for new users, but handle gracefully)
        const userDocRef = doc(db, 'users', result.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          // Update existing user doc with vendor role
          const existingData = userDoc.data();
          const existingRoles = Array.isArray(existingData.role) ? existingData.role : [existingData.role];
          if (!existingRoles.includes('vendor')) {
            existingRoles.push('vendor');
          }
          await updateDoc(userDocRef, {
            role: existingRoles,
            ...vendorData,
            updatedAt: new Date()
          });
        } else {
          // Create new user doc
          await setDoc(userDocRef, vendorData);
        }
        
        // Check if vendor doc already exists
        const vendorDocRef = doc(db, 'vendors', result.user.uid);
        const vendorDoc = await getDoc(vendorDocRef);
        
        if (vendorDoc.exists()) {
          // Update existing vendor doc
          await updateDoc(vendorDocRef, {
            ...vendorData,
            ownerId: result.user.uid,
            updatedAt: new Date()
          });
        } else {
          // Create new vendor doc
          await setDoc(vendorDocRef, {
            ...vendorData,
            ownerId: result.user.uid
          });
        }

        alert('Vendor registration successful! Your account is pending approval. ✅');
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Vendor signup error:', err);
      
      // Handle specific Firebase Authentication errors
      switch (err.code) {
        case 'auth/email-already-in-use':
          alert('This email is already registered. Please sign in instead.');
          break;
        case 'auth/invalid-email':
          alert('Please enter a valid email address.');
          break;
        case 'auth/weak-password':
          alert('Password is too weak. Please choose a stronger password (at least 6 characters).');
          break;
        case 'auth/operation-not-allowed':
          alert('Email/password accounts are not enabled. Please contact support.');
          break;
        case 'auth/network-request-failed':
          alert('Network error. Please check your internet connection and try again.');
          break;
        default:
          // For Firestore errors, use the mapped error
          if (err.message && err.message.includes('Firestore')) {
            alert(mapFirestoreError(err));
          } else {
            alert(`Signup failed: ${err.message || 'An unexpected error occurred'}`);
          }
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div>
      <h3 style={{ marginBottom: '1rem', color: '#333' }}>Account Information</h3>
      <div style={{ 
        marginBottom: '1.5rem', 
        padding: '0.75rem', 
        background: '#e3f2fd', 
        borderRadius: '6px',
        border: '1px solid #90caf9',
        fontSize: '0.875rem',
        color: '#1565c0'
      }}>
        💡 <strong>Tip:</strong> You can use the same email address you used for your customer account. If your email already exists, just enter your existing password to add vendor access.
      </div>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Shop Name *
        </label>
        <input
          type="text"
          placeholder="Enter your Shop/store name"
          value={ShopName}
          onChange={e => setShopName(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Email Address *
        </label>
        <input
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Phone Number * 
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select
            value={country}
            onChange={(e) => {
              const newCountry = e.target.value;
              setCountry(newCountry);
              // Re-validate phone number when country changes
              if (phone) {
                validatePhone(phone, newCountry);
              }
            }}
            style={{
              ...inputStyle,
              width: 'auto',
              minWidth: '120px',
              flexShrink: 0
            }}
          >
            <option value="India">🇮🇳 India</option>
            <option value="Other">🌍 Other</option>
          </select>
          <input
            type="tel"
            placeholder={country === 'India' ? "Enter 10-digit mobile number (e.g., 9876543210)" : "Enter phone with country code (e.g., +1234567890)"}
            value={phone}
            onChange={(e) => {
              let value = e.target.value;
              // Auto-format for Indian numbers
              if (country === 'India') {
                // Only allow digits, +, spaces, and hyphens
                value = value.replace(/[^\d+\s-]/g, '');
                // Limit to reasonable length for Indian numbers
                const digitsOnly = value.replace(/\D/g, '');
                if (digitsOnly.length > 13) {
                  value = phone; // Keep previous value if too long
                }
              }
              validatePhone(value, country);
            }}
            onBlur={() => {
              // Re-validate on blur to ensure final format is correct
              validatePhone(phone, country);
            }}
            style={{
              ...inputStyle,
              flex: 1,
              borderColor: phoneError ? '#ef4444' : (phone && !phoneError ? '#1DB954' : '#ddd')
            }}
          />
        </div>
        {phoneError && (
          <div style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.25rem' }}>
            {phoneError}
          </div>
        )}
        {phone && !phoneError && (
          <div style={{ fontSize: '0.875rem', color: '#22c55e', marginTop: '0.25rem' }}>
            ✅ Valid phone number for {country}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Password *
        </label>
        <input
          type="password"
          placeholder="Create a strong password (minimum 6 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{
            ...inputStyle,
            borderColor: password.length > 0 && password.length < 6 ? '#ef4444' : '#ddd'
          }}
        />
        {password.length > 0 && (
          <div style={{ 
            fontSize: '12px', 
            marginTop: '4px',
            color: password.length < 6 ? '#ef4444' : password.length >= 8 ? '#22c55e' : '#f59e0b'
          }}>
            {password.length < 6 ? '❌ Password too short (minimum 6 characters)' :
             password.length < 8 ? '⚠️ Password acceptable but could be stronger' :
             '✅ Password strength: Good'}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Confirm Password *
        </label>
        <input
          type="password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          style={{
            ...inputStyle,
            borderColor: confirmPassword.length > 0 && password !== confirmPassword ? '#ef4444' : '#ddd'
          }}
        />
        {confirmPassword.length > 0 && password !== confirmPassword && (
          <div style={{ 
            fontSize: '12px', 
            marginTop: '4px',
            color: '#ef4444'
          }}>
            ❌ Passwords do not match
          </div>
        )}
        {confirmPassword.length > 0 && password === confirmPassword && password.length >= 6 && (
          <div style={{ 
            fontSize: '12px', 
            marginTop: '4px',
            color: '#22c55e'
          }}>
            ✅ Passwords match
          </div>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div>
      <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Shop & Address Details</h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Country *
        </label>
        <select
          value={country}
          onChange={(e) => {
            const newCountry = e.target.value;
            setCountry(newCountry);
            // Re-validate phone number when country changes
            if (phone) {
              validatePhone(phone, newCountry);
            }
            if (newCountry !== 'India') {
              setState('');
              setCity('');
              setStateSearch('');
              setCitySearch('');
              setPincode('');
              setPincodeError('');
              setCityError('');
            }
          }}
          style={inputStyle}
        >
          <option value="India">🇮🇳 India</option>
          <option value="Other">🌍 Other</option>
        </select>
        <div style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
          Note: Same country selected for phone number validation
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Store Address *
        </label>
        <textarea
          placeholder="Enter your complete store address"
          value={storeAddress}
          onChange={e => setStoreAddress(e.target.value)}
          style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
        />
      </div>

      {country === 'India' ? (
        <>
          <div style={{ marginBottom: '1rem', position: 'relative' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              State *
            </label>
            <input
              type="text"
              placeholder="Search and select state"
              value={stateSearch}
              onChange={(e) => {
                setStateSearch(e.target.value);
                setShowStateDropdown(true);
                if (!e.target.value) {
                  setState('');
                  setCity('');
                  setCitySearch('');
                }
              }}
              onFocus={() => setShowStateDropdown(true)}
              onBlur={() => setTimeout(() => setShowStateDropdown(false), 200)}
              style={{
                ...inputStyle,
                borderColor: state ? '#1DB954' : '#ddd'
              }}
            />
            {showStateDropdown && filteredStates.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: '8px',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 1000,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                marginTop: '4px'
              }}>
                {filteredStates.map((stateName) => (
                  <div
                    key={stateName}
                    onClick={() => handleStateSelect(stateName)}
                    style={{
                      padding: '0.75rem',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f0f0f0',
                      background: state === stateName ? '#f0fdf4' : '#fff',
                      color: state === stateName ? '#1DB954' : '#333',
                      fontWeight: state === stateName ? '600' : '400'
                    }}
                    onMouseEnter={(e) => {
                      if (state !== stateName) e.currentTarget.style.background = '#f9fafb';
                    }}
                    onMouseLeave={(e) => {
                      if (state !== stateName) e.currentTarget.style.background = '#fff';
                    }}
                  >
                    {stateName}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              City * {state && `(${state})`}
            </label>
            <select
              value={city}
              onChange={(e) => {
                const selectedCity = e.target.value;
                setCity(selectedCity);
                setCitySearch(selectedCity);
                setCityError('');
              }}
              disabled={!state}
              style={{
                ...inputStyle,
                borderColor: cityError ? '#ef4444' : (city && !cityError ? '#1DB954' : '#ddd'),
                background: !state ? '#f5f5f5' : '#fff',
                cursor: !state ? 'not-allowed' : 'pointer',
                color: !state ? '#999' : '#333'
              }}
            >
              <option value="">{state ? `Select a city in ${state}` : "First select a state"}</option>
              {state && getCitiesForState(state).map((cityName) => (
                <option key={cityName} value={cityName}>
                  {cityName}
                </option>
              ))}
            </select>
            {cityError && (
              <div style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.25rem' }}>
                {cityError}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Pincode * (6 digits)
            </label>
            <input
              type="text"
              placeholder="Enter 6-digit pincode"
              value={pincode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                validatePincode(value);
              }}
              maxLength={6}
              style={{
                ...inputStyle,
                borderColor: pincodeError ? '#ef4444' : (pincode && !pincodeError ? '#1DB954' : '#ddd')
              }}
            />
            {pincodeError && (
              <div style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.25rem' }}>
                {pincodeError}
              </div>
            )}
            {pincode && !pincodeError && pincode.length === 6 && (
              <div style={{ fontSize: '0.875rem', color: '#22c55e', marginTop: '0.25rem' }}>
                ✅ Valid pincode
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              State/Province *
            </label>
            <input
              type="text"
              placeholder="Enter state/province"
              value={state}
              onChange={e => setState(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              City *
            </label>
            <input
              type="text"
              placeholder="Enter city"
              value={city}
              onChange={e => setCity(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              ZIP/Postal Code *
            </label>
            <input
              type="text"
              placeholder="Enter ZIP/postal code"
              value={pincode}
              onChange={(e) => validatePincode(e.target.value)}
              style={{
                ...inputStyle,
                borderColor: pincodeError ? '#ef4444' : (pincode && !pincodeError ? '#1DB954' : '#ddd')
              }}
            />
            {pincodeError && (
              <div style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.25rem' }}>
                {pincodeError}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.95rem' }}>
          Delivery Availability
        </label>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            { value: 'home', label: 'Home Delivery' },
            { value: 'self', label: 'Self Pickup' },
            { value: 'both', label: 'Both' }
          ].map((option) => {
            const isSelected = deliveryAvailable === option.value;
            return (
              <label
                key={option.value}
                onClick={() => setDeliveryAvailable(option.value)}
                style={{
                  flex: 1,
                  minWidth: '100px',
                  padding: '0.65rem 0.85rem',
                  border: `1.5px solid ${isSelected ? '#1DB954' : '#ddd'}`,
                  borderRadius: '6px',
                  background: isSelected ? '#f0fdf4' : '#fff',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  fontWeight: isSelected ? '600' : '500',
                  fontSize: '0.9rem',
                  color: isSelected ? '#1DB954' : '#555',
                  boxShadow: isSelected ? '0 2px 4px rgba(29, 185, 84, 0.15)' : '0 1px 2px rgba(0,0,0,0.05)'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = '#1DB954';
                    e.currentTarget.style.background = '#f9fafb';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = '#ddd';
                    e.currentTarget.style.background = '#fff';
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                  }
                }}
              >
                <input
                  type="radio"
                  name="deliveryAvailable"
                  checked={isSelected}
                  onChange={() => setDeliveryAvailable(option.value)}
                  style={{ display: 'none' }}
                />
                {isSelected && <span style={{ fontSize: '1rem', lineHeight: '1' }}>✓</span>}
                {option.label}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div>
      <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Store & Product Information</h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Store Logo (Optional)
        </label>
        
        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Preview and upload buttons */}
        {storeLogoPreview || storeLogo ? (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{
              position: 'relative',
              display: 'inline-block',
              marginBottom: '0.5rem'
            }}>
              <img
                src={storeLogoPreview || storeLogo}
                alt="Store logo preview"
                style={{
                  width: '150px',
                  height: '150px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '2px solid #ddd'
                }}
              />
              {!logoUploading && (
                <button
                  onClick={handleRemoveImage}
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
                    cursor: 'pointer',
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
            {logoUploading && (
              <div style={{ color: '#666', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Uploading image... ⏳
              </div>
            )}
            {storeLogo && !logoUploading && (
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
                disabled={logoUploading}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#1DB954',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: logoUploading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  opacity: logoUploading ? 0.6 : 1
                }}
              >
                📁 Choose from Gallery
              </button>
              <button
                type="button"
                onClick={handleTakePhoto}
                disabled={logoUploading}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#4285F4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: logoUploading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  opacity: logoUploading ? 0.6 : 1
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

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Store Description *
        </label>
        <textarea
          placeholder="Describe your store and what you offer"
          value={storeDescription}
          onChange={e => setStoreDescription(e.target.value)}
          style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Product Categories * (Select all that apply)
        </label>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '0.5rem',
          maxHeight: '200px',
          overflowY: 'auto',
          padding: '0.5rem',
          border: '1px solid #ddd',
          borderRadius: '8px'
        }}>
          {categories.map(category => (
            <label key={category} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={productCategories.includes(category)}
                onChange={() => handleCategoryToggle(category)}
              />
              {category}
            </label>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600' }}>
          Operating Hours (Optional)
        </label>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={is24Hours}
              onChange={(e) => {
                setIs24Hours(e.target.checked);
              }}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span style={{ fontWeight: '500', fontSize: '0.95rem' }}>24 Hours Open</span>
          </label>
        </div>

        {!is24Hours && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.9rem' }}>
                Opening Time
              </label>
              <select
                value={openingTime}
                onChange={(e) => {
                  setOpeningTime(e.target.value);
                  // Ensure closing time is after opening time
                  if (e.target.value >= closingTime) {
                    const timeIndex = timeOptions.findIndex(t => t.value === e.target.value);
                    const nextTime = timeOptions[timeIndex + 1];
                    if (nextTime) {
                      setClosingTime(nextTime.value);
                    }
                  }
                }}
                style={inputStyle}
              >
                {timeOptions.map((time) => (
                  <option key={time.value} value={time.value}>
                    {time.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.9rem' }}>
                Closing Time
              </label>
              <select
                value={closingTime}
                onChange={(e) => {
                  // Ensure closing time is after opening time
                  if (e.target.value > openingTime) {
                    setClosingTime(e.target.value);
                  } else {
                    alert('Closing time must be after opening time');
                  }
                }}
                style={{
                  ...inputStyle,
                  borderColor: closingTime <= openingTime ? '#ef4444' : '#ddd'
                }}
              >
                {timeOptions
                  .filter(time => time.value > openingTime)
                  .map((time) => (
                    <option key={time.value} value={time.value}>
                      {time.label}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}

        {(is24Hours || openingTime || closingTime) && (
          <div style={{ 
            marginTop: '0.75rem', 
            padding: '0.75rem', 
            background: '#f0fdf4', 
            borderRadius: '6px',
            border: '1px solid #1DB954'
          }}>
            <strong style={{ color: '#1DB954', fontSize: '0.9rem' }}>
              Selected: {getOperatingHours()}
            </strong>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div>
      <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Preferences & Policies</h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Return Policy
        </label>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input
              type="checkbox"
              checked={returnPolicy}
              onChange={e => setReturnPolicy(e.target.checked)}
            />
            Accept Returns
          </label>
          {returnPolicy && (
            <textarea
              placeholder="Describe your return policy conditions"
              value={returnConditions}
              onChange={e => setReturnConditions(e.target.value)}
              style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
            />
          )}
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
          Payment Options
        </label>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input
              type="checkbox"
              checked={codAvailable}
              onChange={e => setCodAvailable(e.target.checked)}
            />
            Cash on Delivery (COD)
          </label>
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Preferred Payment Method
          </label>
          <select
            value={preferredPayment}
            onChange={e => setPreferredPayment(e.target.value)}
            style={inputStyle}
          >
            <option value="">Select payment method</option>
            {paymentMethods.map(method => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '1rem',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'all 0.3s ease'
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: '#fff',
        padding: '2.5rem',
        borderRadius: '16px',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ margin: 0, color: '#333', fontWeight: '700', marginBottom: '0.5rem' }}>
            Vendor Registration
          </h2>
          <p style={{ color: '#666', margin: 0 }}>
            Join our platform and start selling your products
          </p>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            {[1, 2, 3, 4].map(num => (
              <div key={num} style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: step >= num ? '#1DB954' : '#ddd',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold'
              }}>
                {num}
              </div>
            ))}
          </div>
          <div style={{
            height: '4px',
            background: '#ddd',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              background: '#1DB954',
              width: `${(step / 4) * 100}%`,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* Form Content */}
        <div style={{ marginBottom: '2rem' }}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </div>

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between' }}>
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              style={{
                ...buttonStyle,
                background: '#6c757d',
                color: 'white'
              }}
            >
              Previous
            </button>
          )}
          
          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              style={{
                ...buttonStyle,
                background: '#1DB954',
                color: 'white',
                marginLeft: 'auto'
              }}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSignup}
              disabled={loading}
              style={{
                ...buttonStyle,
                background: loading ? '#6c757d' : '#1DB954',
                color: 'white',
                marginLeft: 'auto',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Creating Account...' : 'Create Vendor Account'}
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <span style={{ color: '#555' }}>Already have an account? </span>
          <a href="/login" style={{ color: '#1DB954', fontWeight: '600', textDecoration: 'none' }}>
            Login here
          </a>
        </div>
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <span style={{ color: '#555' }}>Want to shop instead? </span>
          <a href="/signup" style={{ color: '#4285F4', fontWeight: '600', textDecoration: 'none' }}>
            Sign up as Customer
          </a>
        </div>
        {process.env.NODE_ENV === 'development' && (
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              onClick={handleDebugTest}
              style={{
                padding: '0.5rem 1rem',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              🔧 Debug Firebase Auth
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 