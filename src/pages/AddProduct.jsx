import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { db } from "../firebaseConfig";
import { 
  collection, 
  addDoc, 
  doc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy
} from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";

// Custom Components (unchanged)
const LoadingSpinner = ({ size = "md" }) => {
  const sizes = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" };
  return (
    <div className="flex justify-center items-center">
      <div className={`${sizes[size]} border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin`}></div>
    </div>
  );
};

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

const ProductManager = () => {
  const [searchParams] = useSearchParams();
  // --- States ---
  const [mode, setMode] = useState("add");
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    oldPrice: "",           // original price for strikethrough
    rating: "",             // product rating (0-5)
    reviewCount: "",        // number of reviews
    isBestSeller: false,    // boolean for Best Seller badge
    unit: "",               // e.g., "1 kg", "500g", "12 pieces"
    stockStatus: "In Stock",
    tags: ""
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Edit mode states
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Banner/Poster states
  const [banners, setBanners] = useState([]);
  const [posters, setPosters] = useState([]);
  const [productMenus, setProductMenus] = useState([]);
  const [aboutImages, setAboutImages] = useState([]);
  const [findUsImages, setFindUsImages] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  // Media form states
  const [mediaForm, setMediaForm] = useState({
    displayPosition: "Top",
    active: true
  });

  // Confirmation modal
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: ""
  });

  // Auth states
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Stats
  const [productMenuForm, setProductMenuForm] = useState({ title: "", category: "Cakes" });

  const [stats, setStats] = useState({
    totalProducts: 0,
    outOfStock: 0,
    activeBanners: 0,
    activePosters: 0,
    activeProductMenus: 0,
    activeAboutImages: 0,
    activeFindUsImages: 0
  });

  const auth = getAuth();
  const CLOUDINARY_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  const CLOUDINARY_CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

  // --- Activity Tracker (unchanged) ---
  useEffect(() => {
    const handleActivity = () => setLastActivity(Date.now());
    
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('click', handleActivity);
    
    const checkInactivity = setInterval(() => {
      const minutesInactive = (Date.now() - lastActivity) / (1000 * 60);
      if (minutesInactive > 30 && user) {
        auth.signOut();
        alert("Session expired due to inactivity");
      }
    }, 60000);
    
    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('click', handleActivity);
      clearInterval(checkInactivity);
    };
  }, [lastActivity, user, auth]);

  // --- Helper: calculate discount percentage ---
  const calculateDiscount = (oldPrice, price) => {
    if (!oldPrice || !price) return null;
    const old = parseFloat(oldPrice);
    const curr = parseFloat(price);
    if (old <= 0 || curr <= 0 || curr >= old) return null;
    return Math.round(((old - curr) / old) * 100);
  };

  // --- Validation Functions (removed weight & discount) ---
  const validateForm = () => {
    const errors = {};
    
    if (!form.name.trim()) errors.name = "Product name is required";
    if (!form.category) errors.category = "Category is required";
    if (!form.description.trim()) errors.description = "Description is required";
    if (!form.price || parseFloat(form.price) <= 0) errors.price = "Valid price is required";
    if (!form.stockStatus) errors.stockStatus = "Stock status is required";
    if (form.oldPrice && parseFloat(form.oldPrice) <= 0) errors.oldPrice = "Old price must be positive";
    if (form.rating && (parseFloat(form.rating) < 0 || parseFloat(form.rating) > 5)) errors.rating = "Rating must be between 0 and 5";
    if (form.reviewCount && parseInt(form.reviewCount) < 0) errors.reviewCount = "Review count cannot be negative";
    
    if (mode === "add" && !imageFile) {
      errors.image = "Product image is required";
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateImage = (file) => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    
    if (!file) return "No file selected";
    if (!validTypes.includes(file.type)) return "Only JPG, PNG, and WebP images are allowed";
    if (file.size > maxSize) return "Image size must be less than 5MB";
    return null;
  };

  // --- Handlers (removed weight/discount) ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const error = validateImage(file);
    if (error) {
      alert(error);
      return;
    }
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setFormErrors(prev => ({ ...prev, image: null }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setForm(prev => ({ ...prev, [name]: newValue }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleMediaFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setMediaForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const resetForm = useCallback(() => {
    setForm({
      name: "",
      category: "",
      description: "",
      price: "",
      oldPrice: "",
      rating: "",
      reviewCount: "",
      isBestSeller: false,
      unit: "",
      stockStatus: "In Stock",
      tags: ""
    });
    setImageFile(null);
    setImagePreview(null);
    setSelectedProduct(null);
    setSearchTerm("");
    setFormErrors({});
    setMediaForm({
      displayPosition: "Top",
      active: true
    });
  }, []);

  // --- Cloudinary Upload (unchanged) ---
  const uploadToCloudinary = async () => {
    if (!imageFile) return null;
    
    setUploading(true);
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("upload_preset", CLOUDINARY_PRESET);
    
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
        { method: "POST", body: formData }
      );
      
      if (!response.ok) throw new Error("Upload failed");
      
      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  // --- Firestore Operations (removed weight, auto-calc discount) ---
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const productsQuery = query(
        collection(db, "products"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(productsQuery);
      const productList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productList);
      setFilteredProducts(productList);
      
      setStats(prev => ({
        ...prev,
        totalProducts: productList.length,
        outOfStock: productList.filter(p => p.stockStatus === "Out of Stock").length
      }));
    } catch (error) {
      console.error("Fetch products error:", error);
      alert("Failed to load products");
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchBanners = async () => {
    setLoadingMedia(true);
    try {
      const querySnapshot = await getDocs(collection(db, "banners"));
      const bannerList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBanners(bannerList);
      setStats(prev => ({
        ...prev,
        activeBanners: bannerList.filter(b => b.active).length
      }));
    } catch (error) {
      console.error("Fetch banners error:", error);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchPosters = async () => {
    setLoadingMedia(true);
    try {
      const querySnapshot = await getDocs(collection(db, "posters"));
      const posterList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosters(posterList);
      setStats(prev => ({
        ...prev,
        activePosters: posterList.filter(p => p.active).length
      }));
    } catch (error) {
      console.error("Fetch posters error:", error);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchProductMenus = async () => {
    setLoadingMedia(true);
    try {
      const querySnapshot = await getDocs(collection(db, "productMenus"));
      const items = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setProductMenus(items);
      setStats(prev => ({
        ...prev,
        activeProductMenus: items.filter(item => item.active).length
      }));
    } catch (error) {
      console.error("Fetch product menus error:", error);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchAboutImages = async () => {
    setLoadingMedia(true);
    try {
      const querySnapshot = await getDocs(collection(db, "aboutImages"));
      const items = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setAboutImages(items);
      setStats(prev => ({
        ...prev,
        activeAboutImages: items.filter(item => item.active).length
      }));
    } catch (error) {
      console.error("Fetch About Us images error:", error);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchFindUsImages = async () => {
    setLoadingMedia(true);
    try {
      const querySnapshot = await getDocs(collection(db, "findUsImages"));
      const items = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setFindUsImages(items);
      setStats(prev => ({
        ...prev,
        activeFindUsImages: items.filter(item => item.active).length
      }));
    } catch (error) {
      console.error("Fetch Find Us images error:", error);
    } finally {
      setLoadingMedia(false);
    }
  };

  // --- Auth Effect (unchanged) ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userRef = doc(db, "User_Data", currentUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists() && userSnap.data().role === "owner") {
            setIsOwner(true);
            fetchProducts();
            fetchBanners();
            fetchPosters();
            fetchProductMenus();
            fetchFindUsImages();
            fetchAboutImages();
            fetchFindUsImages();
          } else {
            setIsOwner(false);
          }
        } catch (error) {
          console.error("Auth error:", error);
          setIsOwner(false);
        }
      } else {
        setUser(null);
        setIsOwner(false);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  // --- Search Filter (unchanged) ---
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.tags && product.tags.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  // --- Product Operations (auto‑discount) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isOwner) return;
    
    if (!validateForm()) return;
    
    try {
      const imageUrl = await uploadToCloudinary();
      const discount = calculateDiscount(form.oldPrice, form.price);
      
      await addDoc(collection(db, "products"), {
        ...form,
        price: parseFloat(form.price),
        oldPrice: form.oldPrice ? parseFloat(form.oldPrice) : null,
        rating: form.rating ? parseFloat(form.rating) : null,
        reviewCount: form.reviewCount ? parseInt(form.reviewCount) : null,
        isBestSeller: form.isBestSeller,
        unit: form.unit || null,
        discount: discount,
        tags: form.tags ? form.tags.split(',').map(tag => tag.trim()) : [],
        imageUrl,
        createdAt: new Date(),
        createdBy: user.uid,
        createdByEmail: user.email
      });
      
      alert("✅ Product added successfully!");
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Add Product Error:", error);
      alert("❌ Failed to add product. Please try again.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!isOwner || !selectedProduct) return;
    
    if (!validateForm()) return;
    
    try {
      let imageUrl = selectedProduct.imageUrl;
      if (imageFile) {
        imageUrl = await uploadToCloudinary();
      }
      
      const discount = calculateDiscount(form.oldPrice, form.price);
      
      const productRef = doc(db, "products", selectedProduct.id);
      await updateDoc(productRef, {
        ...form,
        price: parseFloat(form.price),
        oldPrice: form.oldPrice ? parseFloat(form.oldPrice) : null,
        rating: form.rating ? parseFloat(form.rating) : null,
        reviewCount: form.reviewCount ? parseInt(form.reviewCount) : null,
        isBestSeller: form.isBestSeller,
        unit: form.unit || null,
        discount: discount,
        tags: form.tags ? form.tags.split(',').map(tag => tag.trim()) : [],
        imageUrl,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      
      alert("✅ Product updated successfully!");
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Update Product Error:", error);
      alert("❌ Failed to update product.");
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    
    try {
      await deleteDoc(doc(db, "products", selectedProduct.id));
      alert("✅ Product deleted!");
      resetForm();
      fetchProducts();
      setConfirmModal({ isOpen: false });
    } catch (error) {
      console.error("Delete Product Error:", error);
      alert("❌ Failed to delete product.");
    }
  };

  const selectProductForEdit = (product) => {
    setSelectedProduct(product);
    setForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price?.toString() || "",
      oldPrice: product.oldPrice?.toString() || "",
      rating: product.rating?.toString() || "",
      reviewCount: product.reviewCount?.toString() || "",
      isBestSeller: product.isBestSeller || false,
      unit: product.unit || "",
      stockStatus: product.stockStatus || "In Stock",
      tags: product.tags?.join(', ') || ""
    });
    setImagePreview(product.imageUrl);
  };

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    const productId = searchParams.get("productId");
    if (modeParam !== "edit" || !productId) return;

    setMode("edit");
    const match = products.find((product) => product.id === productId);
    if (match) selectProductForEdit(match);
  }, [searchParams, products]);

  // --- Media Operations (unchanged) ---
  const handleAddMedia = async (type) => {
    if (!isOwner || !imageFile) {
      alert(`Please select an image for the ${type}`);
      return;
    }
    
    try {
      const imageUrl = await uploadToCloudinary();
      const collectionName = type === 'banner' ? 'banners' : 'posters';
      
      await addDoc(collection(db, collectionName), {
        imageUrl,
        displayPosition: mediaForm.displayPosition,
        active: mediaForm.active,
        createdAt: new Date(),
        createdBy: user.uid,
        createdByEmail: user.email,
        aspectRatio: type === 'banner' ? '12:3' : '3:4',
        type: type
      });
      
      alert(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} added!`);
      setImageFile(null);
      setImagePreview(null);
      setMediaForm({
        displayPosition: "Top",
        active: true
      });
      
      if (type === 'banner') fetchBanners();
      else fetchPosters();
    } catch (error) {
      console.error(`Add ${type} Error:`, error);
      alert(`❌ Failed to add ${type}.`);
    }
  };

  const toggleMediaStatus = async (item, type) => {
    try {
      const collectionName = type === 'banner' ? 'banners' : 'posters';
      const itemRef = doc(db, collectionName, item.id);
      await updateDoc(itemRef, {
        active: !item.active,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      
      alert(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} ${!item.active ? "activated" : "deactivated"}!`);
      
      if (type === 'banner') fetchBanners();
      else fetchPosters();
    } catch (error) {
      console.error(`Toggle ${type} Error:`, error);
      alert(`❌ Failed to update ${type}.`);
    }
  };

  const updateMediaPosition = async (item, type, position) => {
    try {
      const collectionName = type === 'banner' ? 'banners' : 'posters';
      const itemRef = doc(db, collectionName, item.id);
      await updateDoc(itemRef, {
        displayPosition: position,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      
      alert(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} position updated to ${position}!`);
      
      if (type === 'banner') fetchBanners();
      else fetchPosters();
    } catch (error) {
      console.error(`Update ${type} position Error:`, error);
      alert(`❌ Failed to update ${type} position.`);
    }
  };

  const handleAddProductMenu = async () => {
    if (!isOwner || !imageFile) {
      alert("Please select a product menu image");
      return;
    }

    try {
      const imageUrl = await uploadToCloudinary();
      await addDoc(collection(db, "productMenus"), {
        imageUrl,
        title: productMenuForm.title.trim() || productMenuForm.category,
        category: productMenuForm.category,
        active: true,
        createdAt: new Date(),
        createdBy: user.uid,
        createdByEmail: user.email
      });
      alert("✅ Product menu image added!");
      setImageFile(null);
      setImagePreview(null);
      setProductMenuForm({ title: "", category: "Cakes" });
      fetchProductMenus();
    } catch (error) {
      console.error("Add product menu error:", error);
      alert("❌ Failed to add product menu.");
    }
  };

  const toggleProductMenu = async (item) => {
    try {
      await updateDoc(doc(db, "productMenus", item.id), {
        active: !item.active,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      fetchProductMenus();
    } catch (error) {
      console.error("Toggle product menu error:", error);
      alert("❌ Failed to update product menu.");
    }
  };

  const handleDeleteProductMenu = async (item) => {
    try {
      await deleteDoc(doc(db, "productMenus", item.id));
      setConfirmModal({ isOpen: false });
      fetchProductMenus();
      alert("✅ Product menu deleted!");
    } catch (error) {
      console.error("Delete product menu error:", error);
      alert("❌ Failed to delete product menu.");
    }
  };

  const handleAddAboutImage = async () => {
    if (!isOwner || !imageFile) {
      alert("Please select an About Us image");
      return;
    }

    try {
      const imageUrl = await uploadToCloudinary();
      const existing = await getDocs(collection(db, "aboutImages"));
      await Promise.all(existing.docs.map((item) =>
        updateDoc(doc(db, "aboutImages", item.id), { active: false })
      ));
      await addDoc(collection(db, "aboutImages"), {
        imageUrl,
        active: true,
        createdAt: new Date(),
        createdBy: user.uid,
        createdByEmail: user.email
      });
      alert("✅ About Us image uploaded and activated!");
      setImageFile(null);
      setImagePreview(null);
      fetchAboutImages();
    } catch (error) {
      console.error("Add About Us image error:", error);
      alert("❌ Failed to add About Us image.");
    }
  };

  const toggleAboutImage = async (item) => {
    try {
      if (!item.active) {
        const existing = await getDocs(collection(db, "aboutImages"));
        await Promise.all(existing.docs.map((image) =>
          updateDoc(doc(db, "aboutImages", image.id), { active: false })
        ));
      }
      await updateDoc(doc(db, "aboutImages", item.id), {
        active: !item.active,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      fetchAboutImages();
    } catch (error) {
      console.error("Toggle About Us image error:", error);
      alert("❌ Failed to update About Us image.");
    }
  };

  const handleDeleteAboutImage = async (item) => {
    try {
      await deleteDoc(doc(db, "aboutImages", item.id));
      setConfirmModal({ isOpen: false });
      fetchAboutImages();
      alert("✅ About Us image deleted!");
    } catch (error) {
      console.error("Delete About Us image error:", error);
      alert("❌ Failed to delete About Us image.");
    }
  };

  const handleAddFindUsImage = async () => {
    if (!isOwner || !imageFile) {
      alert("Please select a Find Us image");
      return;
    }

    try {
      const imageUrl = await uploadToCloudinary();
      const existing = await getDocs(collection(db, "findUsImages"));
      await Promise.all(existing.docs.map((item) =>
        updateDoc(doc(db, "findUsImages", item.id), { active: false })
      ));
      await addDoc(collection(db, "findUsImages"), {
        imageUrl,
        active: true,
        createdAt: new Date(),
        createdBy: user.uid,
        createdByEmail: user.email
      });
      alert("✅ Find Us image uploaded and activated!");
      setImageFile(null);
      setImagePreview(null);
      fetchFindUsImages();
    } catch (error) {
      console.error("Add Find Us image error:", error);
      alert("❌ Failed to add Find Us image.");
    }
  };

  const toggleFindUsImage = async (item) => {
    try {
      if (!item.active) {
        const existing = await getDocs(collection(db, "findUsImages"));
        await Promise.all(existing.docs.map((image) =>
          updateDoc(doc(db, "findUsImages", image.id), { active: false })
        ));
      }
      await updateDoc(doc(db, "findUsImages", item.id), {
        active: !item.active,
        updatedAt: new Date(),
        updatedBy: user.uid
      });
      fetchFindUsImages();
    } catch (error) {
      console.error("Toggle Find Us image error:", error);
      alert("❌ Failed to update Find Us image.");
    }
  };

  const handleDeleteFindUsImage = async (item) => {
    try {
      await deleteDoc(doc(db, "findUsImages", item.id));
      setConfirmModal({ isOpen: false });
      fetchFindUsImages();
      alert("✅ Find Us image deleted!");
    } catch (error) {
      console.error("Delete Find Us image error:", error);
      alert("❌ Failed to delete Find Us image.");
    }
  };

  const handleDeleteMedia = async (item, type) => {
    try {
      const collectionName = type === 'banner' ? 'banners' : 'posters';
      await deleteDoc(doc(db, collectionName, item.id));
      alert(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} deleted!`);
      
      if (type === 'banner') fetchBanners();
      else fetchPosters();
      setConfirmModal({ isOpen: false });
    } catch (error) {
      console.error(`Delete ${type} Error:`, error);
      alert(`❌ Failed to delete ${type}.`);
    }
  };

  // --- Render Loading & Auth States (unchanged) ---
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
        <span className="ml-3 text-lg">Checking permissions...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please login to access the admin dashboard</p>
          <button 
            onClick={() => window.location.href = '/login'}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <div className="text-5xl mb-4 text-red-500">🚫</div>
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-gray-600">Owner privileges required to access this dashboard</p>
          <p className="text-sm text-gray-500 mt-2">Logged in as: {user.email}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600">Manage products, banners, and posters</p>
            <p className="text-sm text-gray-500 mt-1">
              Welcome, {user.email} • Last active: {new Date(lastActivity).toLocaleTimeString()}
            </p>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 md:mt-0">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-2xl font-bold text-blue-600">{stats.totalProducts}</div>
              <div className="text-sm text-gray-600">Products</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-2xl font-bold text-green-600">{stats.activeBanners}</div>
              <div className="text-sm text-gray-600">Active Banners</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-2xl font-bold text-amber-600">{stats.activePosters}</div>
              <div className="text-sm text-gray-600">Active Posters</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-2xl font-bold text-red-600">{stats.outOfStock}</div>
              <div className="text-sm text-gray-600">Out of Stock</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: "add", label: "➕ Add Product", color: "blue" },
            { id: "edit", label: "✏️ Manage Products", color: "green" },
            { id: "banner", label: "🖼️ Manage Banners", color: "purple" },
            { id: "poster", label: "🥐 Manage Posters", color: "amber" },
            { id: "productMenu", label: "🧾 Product Menu Images", color: "pink" },
            { id: "about", label: "💝 About Us Image", color: "rose" },
            { id: "findUs", label: "📍 Find Us Image", color: "emerald" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setMode(tab.id); resetForm(); }}
              className={`px-5 py-3 rounded-lg font-semibold transition-all ${
                mode === tab.id 
                  ? `bg-${tab.color}-600 text-white shadow-lg` 
                  : `bg-white text-gray-700 hover:bg-${tab.color}-50 hover:border-${tab.color}-200`
              } border`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {/* ADD PRODUCT MODE (removed weight & discount fields) */}
          {mode === "add" && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-2 text-gray-800">Add New Product</h2>
              <p className="text-gray-600 mb-6">Fill in the product details below</p>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g., Chocolate Fudge Cake"
                      required
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.name ? 'border-red-500' : ''}`}
                    />
                    {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.category ? 'border-red-500' : ''}`}
                    >
                      <option value="">-- Select Category --</option>
                      <option value="Cakes">Cakes</option>
                      <option value="Cookies">Cookies</option>
                      <option value="Pastries">Pastries</option>
                      <option value="Cupcakes">Cupcakes</option>
                      <option value="Breads">Breads</option>
                      <option value="Desserts">Desserts</option>
                    </select>
                    {formErrors.category && <p className="text-red-500 text-sm mt-1">{formErrors.category}</p>}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe your product..."
                    required
                    className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.description ? 'border-red-500' : ''}`}
                  />
                  {formErrors.description && <p className="text-red-500 text-sm mt-1">{formErrors.description}</p>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      name="price"
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      required
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.price ? 'border-red-500' : ''}`}
                    />
                    {formErrors.price && <p className="text-red-500 text-sm mt-1">{formErrors.price}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Original Price (₹) - for strikethrough
                    </label>
                    <input
                      name="oldPrice"
                      type="number"
                      step="0.01"
                      value={form.oldPrice}
                      onChange={handleChange}
                      placeholder="e.g., 150"
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.oldPrice ? 'border-red-500' : ''}`}
                    />
                    {/* Discount preview (read‑only) */}
<div className="mt-2 text-right">
  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200">
    <span className="text-sm text-gray-600">Discount:</span>
    <span className="font-mono font-bold text-lg text-red-500">
      {(() => {
        const price = parseFloat(form.price);
        const oldPrice = parseFloat(form.oldPrice);
        if (!isNaN(price) && !isNaN(oldPrice) && oldPrice > 0 && price < oldPrice) {
          const discount = Math.round(((oldPrice - price) / oldPrice) * 100);
          return `${discount}% off`;
        }
        return "—";
      })()}
    </span>
    <span className="text-xs text-gray-400">(auto‑calculated)</span>
  </div>
</div>
                    {formErrors.oldPrice && <p className="text-red-500 text-sm mt-1">{formErrors.oldPrice}</p>}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit (e.g., 1 kg, 500g, 12 pieces)
                  </label>
                  <input
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    placeholder="e.g., 500g"
                    className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rating (0 - 5)
                    </label>
                    <input
                      name="rating"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={form.rating}
                      onChange={handleChange}
                      placeholder="e.g., 4.5"
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.rating ? 'border-red-500' : ''}`}
                    />
                    {formErrors.rating && <p className="text-red-500 text-sm mt-1">{formErrors.rating}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Review Count
                    </label>
                    <input
                      name="reviewCount"
                      type="number"
                      min="0"
                      value={form.reviewCount}
                      onChange={handleChange}
                      placeholder="e.g., 1240"
                      className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.reviewCount ? 'border-red-500' : ''}`}
                    />
                    {formErrors.reviewCount && <p className="text-red-500 text-sm mt-1">{formErrors.reviewCount}</p>}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock Status *
                  </label>
                  <select
                    name="stockStatus"
                    value={form.stockStatus}
                    onChange={handleChange}
                    required
                    className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${formErrors.stockStatus ? 'border-red-500' : ''}`}
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Pre-order">Pre-order</option>
                  </select>
                  {formErrors.stockStatus && <p className="text-red-500 text-sm mt-1">{formErrors.stockStatus}</p>}
                </div>
                
                <div className="flex items-center gap-3">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="isBestSeller"
                      checked={form.isBestSeller}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Mark as Best Seller</span>
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    name="tags"
                    value={form.tags}
                    onChange={handleChange}
                    placeholder="e.g., chocolate, birthday, gluten-free"
                    className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Image *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                      className="hidden"
                      id="product-image"
                    />
                    <label htmlFor="product-image" className="cursor-pointer block">
                      {imagePreview ? (
                        <div className="flex flex-col items-center">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-48 h-48 object-cover rounded-lg mb-4"
                          />
                          <span className="text-blue-600 hover:text-blue-800">
                            Change Image
                          </span>
                        </div>
                      ) : (
                        <div className="py-8">
                          <div className="text-4xl mb-2">📷</div>
                          <p className="text-gray-600">Click to upload product image</p>
                          <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WebP • Max 5MB</p>
                        </div>
                      )}
                    </label>
                  </div>
                  {formErrors.image && <p className="text-red-500 text-sm mt-1">{formErrors.image}</p>}
                </div>
                
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center">
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">Uploading...</span>
                    </span>
                  ) : (
                    "➕ Add Product"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* EDIT PRODUCT MODE (removed weight & discount) */}
          {mode === "edit" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Product List */}
              <div>
                <div className="sticky top-6">
                  <h2 className="text-xl font-bold mb-4 text-gray-800">Product List</h2>
                  
                  <div className="relative mb-4">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by name, category, or tags..."
                      className="w-full border px-4 py-3 pl-10 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                    <span className="absolute left-3 top-3.5 text-gray-400">🔍</span>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">
                        Showing {filteredProducts.length} of {products.length} products
                      </span>
                      <button
                        onClick={fetchProducts}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>
                  
                  {loadingProducts ? (
                    <div className="text-center py-12">
                      <LoadingSpinner size="lg" />
                      <p className="text-gray-600 mt-3">Loading products...</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          onClick={() => selectProductForEdit(product)}
                          className={`p-4 border rounded-xl cursor-pointer transition-all ${
                            selectedProduct?.id === product.id
                              ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 shadow-md"
                              : "hover:bg-gray-50 hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            {product.imageUrl && (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-16 h-16 object-cover rounded-lg"
                              />
                            )}
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <h3 className="font-semibold text-gray-800">{product.name}</h3>
                                <span className={`px-2 py-1 text-xs rounded-full ${
                                  product.stockStatus === "In Stock"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}>
                                  {product.stockStatus}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">{product.category}</p>
                              <div className="flex justify-between items-center mt-1">
                                <span className="font-bold text-lg">₹{product.price}</span>
                                {product.oldPrice && (
                                  <span className="text-sm text-gray-400 line-through ml-2">₹{product.oldPrice}</span>
                                )}
                                {product.discount > 0 && (
                                  <span className="text-sm text-red-600 ml-2">
                                    {product.discount}% off
                                  </span>
                                )}
                              </div>
                              {product.isBestSeller && (
                                <span className="inline-block mt-1 text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">⭐ Best Seller</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {filteredProducts.length === 0 && (
                        <div className="text-center py-12 border rounded-xl">
                          <div className="text-5xl mb-4">📦</div>
                          <p className="text-gray-600">No products found</p>
                          {searchTerm && (
                            <p className="text-sm text-gray-500 mt-1">
                              Try a different search term
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Edit Form (removed weight & discount) */}
              <div>
                <h2 className="text-xl font-bold mb-4 text-gray-800">
                  {selectedProduct ? "Edit Product" : "Select a Product"}
                </h2>
                
                {selectedProduct ? (
                  <form onSubmit={handleUpdate} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Product Name *
                        </label>
                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.name ? "border-red-500" : ""}`}
                        />
                        {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Category *
                        </label>
                        <select
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          required
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.category ? "border-red-500" : ""}`}
                        >
                          <option value="">Select Category</option>
                          <option value="Cakes">Cakes</option>
                          <option value="Cookies">Cookies</option>
                          <option value="Pastries">Pastries</option>
                          <option value="Cupcakes">Cupcakes</option>
                          <option value="Breads">Breads</option>
                          <option value="Desserts">Desserts</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows="3"
                        required
                        className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.description ? "border-red-500" : ""}`}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Selling Price (₹) *
                        </label>
                        <input
                          name="price"
                          type="number"
                          step="0.01"
                          value={form.price}
                          onChange={handleChange}
                          required
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.price ? "border-red-500" : ""}`}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Original Price (₹) - for strikethrough
                        </label>
                        <input
                          name="oldPrice"
                          type="number"
                          step="0.01"
                          value={form.oldPrice}
                          onChange={handleChange}
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.oldPrice ? "border-red-500" : ""}`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit (e.g., 1 kg, 500g)
                      </label>
                      <input
                        name="unit"
                        value={form.unit}
                        onChange={handleChange}
                        placeholder="e.g., 500g"
                        className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Rating (0-5)
                        </label>
                        <input
                          name="rating"
                          type="number"
                          step="0.1"
                          min="0"
                          max="5"
                          value={form.rating}
                          onChange={handleChange}
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.rating ? "border-red-500" : ""}`}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Review Count
                        </label>
                        <input
                          name="reviewCount"
                          type="number"
                          min="0"
                          value={form.reviewCount}
                          onChange={handleChange}
                          className={`w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${formErrors.reviewCount ? "border-red-500" : ""}`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Stock Status *
                      </label>
                      <select
                        name="stockStatus"
                        value={form.stockStatus}
                        onChange={handleChange}
                        required
                        className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                        <option value="Pre-order">Pre-order</option>
                      </select>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          name="isBestSeller"
                          checked={form.isBestSeller}
                          onChange={handleChange}
                          className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Mark as Best Seller</span>
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tags (comma separated)
                      </label>
                      <input
                        name="tags"
                        value={form.tags}
                        onChange={handleChange}
                        placeholder="e.g., chocolate, birthday, gluten-free"
                        className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Image
                      </label>
                      <div className="flex items-center gap-4 mb-4">
                        <img
                          src={selectedProduct.imageUrl}
                          alt="Current"
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                        <span className="text-gray-600">Click below to update</span>
                      </div>
                      
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="w-full border px-4 py-3 rounded-lg"
                      />
                      {imagePreview && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 mb-2">New preview:</p>
                          <img
                            src={imagePreview}
                            alt="New preview"
                            className="w-24 h-24 object-cover rounded-lg border"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        disabled={uploading}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700"
                      >
                        {uploading ? "Updating..." : "💾 Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmModal({
                            isOpen: true,
                            title: "Delete Product",
                            message: `Are you sure you want to delete "${selectedProduct.name}"? This action cannot be undone.`,
                            onConfirm: handleDeleteProduct,
                            type: "delete"
                          });
                        }}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-3 rounded-lg font-semibold hover:from-red-700 hover:to-red-800"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                    <div className="text-5xl mb-4">📝</div>
                    <p className="text-gray-600">Select a product to edit</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Click on any product from the list to edit its details
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BANNER MODE (unchanged) */}
          {mode === "banner" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-bold mb-4 text-gray-800">Add New Banner</h2>
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6">
                  <form onSubmit={(e) => { e.preventDefault(); handleAddMedia('banner'); }}>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Upload Banner Image
                        <span className="text-xs text-gray-500 ml-2">(Recommended: 1200×300 pixels)</span>
                      </label>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          required
                          className="hidden"
                          id="banner-upload"
                        />
                        <label htmlFor="banner-upload" className="cursor-pointer block">
                          {imagePreview ? (
                            <div>
                              <img
                                src={imagePreview}
                                alt="Banner preview"
                                className="w-full object-cover rounded-lg mb-4"
                                style={{ aspectRatio: "12/3" }}
                              />
                              <span className="text-purple-600 hover:text-purple-800">
                                Change Image
                              </span>
                            </div>
                          ) : (
                            <div className="py-8">
                              <div className="text-4xl mb-2">🖼️</div>
                              <p className="text-gray-600">Click to upload banner</p>
                              <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WebP • Max 5MB</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Display Position *
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className={`flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${mediaForm.displayPosition === "Top" ? "bg-purple-100 border-purple-500" : "hover:bg-gray-50"}`}>
                          <input
                            type="radio"
                            name="displayPosition"
                            value="Top"
                            checked={mediaForm.displayPosition === "Top"}
                            onChange={handleMediaFormChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <div className="text-2xl mb-1">⬆️</div>
                            <span className="font-medium">Top</span>
                            <p className="text-xs text-gray-500 mt-1">Appears at the top</p>
                          </div>
                        </label>
                        <label className={`flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${mediaForm.displayPosition === "Middle" ? "bg-purple-100 border-purple-500" : "hover:bg-gray-50"}`}>
                          <input
                            type="radio"
                            name="displayPosition"
                            value="Middle"
                            checked={mediaForm.displayPosition === "Middle"}
                            onChange={handleMediaFormChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <div className="text-2xl mb-1">⚡</div>
                            <span className="font-medium">Middle</span>
                            <p className="text-xs text-gray-500 mt-1">Appears in the middle</p>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="flex items-center cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            name="active"
                            checked={mediaForm.active}
                            onChange={handleMediaFormChange}
                            className="sr-only"
                          />
                          <div className={`block w-14 h-8 rounded-full ${mediaForm.active ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
                          <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${mediaForm.active ? 'translate-x-6' : ''}`}></div>
                        </div>
                        <div className="ml-3">
                          <span className="font-medium text-gray-700">Active Status</span>
                          <p className="text-sm text-gray-500">
                            {mediaForm.active ? "Banner will be visible to users" : "Banner will be hidden from users"}
                          </p>
                        </div>
                      </label>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={uploading || !imageFile}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {uploading ? "Uploading..." : "➕ Add Banner"}
                    </button>
                  </form>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Manage Banners</h2>
                  <span className="text-sm text-gray-600">
                    Active: <span className="font-bold text-green-600">{stats.activeBanners}</span> / Total: {banners.length}
                  </span>
                </div>
                
                {loadingMedia ? (
                  <div className="text-center py-12">
                    <LoadingSpinner size="lg" />
                    <p className="text-gray-600 mt-3">Loading banners...</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {banners.map((banner) => (
                      <div
                        key={banner.id}
                        className="border rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                      >
                        <div className="relative group">
                          <img
                            src={banner.imageUrl}
                            alt="Banner"
                            className="w-full object-cover"
                            style={{ aspectRatio: "12/3" }}
                          />
                          <div className="absolute top-3 right-3 flex gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                banner.active
                                  ? "bg-green-500 text-white shadow-lg"
                                  : "bg-gray-500 text-white"
                              }`}
                            >
                              {banner.active ? "ACTIVE" : "INACTIVE"}
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                banner.displayPosition === "Top" 
                                  ? "bg-blue-500 text-white" 
                                  : "bg-amber-500 text-white"
                              }`}
                            >
                              {banner.displayPosition?.toUpperCase() || "TOP"}
                            </span>
                          </div>
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200"></div>
                        </div>
                        
                        <div className="p-4 bg-gray-50">
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Position</p>
                              <div className="flex justify-center gap-2 mt-1">
                                <button
                                  onClick={() => updateMediaPosition(banner, 'banner', 'Top')}
                                  className={`px-3 py-1 text-xs rounded ${banner.displayPosition === 'Top' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                  Top
                                </button>
                                <button
                                  onClick={() => updateMediaPosition(banner, 'banner', 'Middle')}
                                  className={`px-3 py-1 text-xs rounded ${banner.displayPosition === 'Middle' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                  Middle
                                </button>
                              </div>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Status</p>
                              <button
                                onClick={() => toggleMediaStatus(banner, 'banner')}
                                className={`mt-1 w-full py-1 text-xs rounded-lg font-semibold transition-colors ${
                                  banner.active
                                    ? "bg-yellow-500 text-white hover:bg-yellow-600"
                                    : "bg-green-500 text-white hover:bg-green-600"
                                }`}
                              >
                                {banner.active ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setConfirmModal({
                                  isOpen: true,
                                  title: "Delete Banner",
                                  message: "Are you sure you want to delete this banner? This action cannot be undone.",
                                  onConfirm: () => handleDeleteMedia(banner, 'banner'),
                                  type: "delete"
                                });
                              }}
                              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-2 rounded-lg font-semibold hover:from-red-600 hover:to-red-700 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                          <div className="text-xs text-gray-500 mt-3">
                            Added: {new Date(banner.createdAt?.toDate()).toLocaleDateString()} • 
                            Position: {banner.displayPosition || "Top"} • 
                            By: {banner.createdByEmail || "Unknown"}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {banners.length === 0 && (
                      <div className="text-center py-12 border rounded-xl">
                        <div className="text-5xl mb-4">🏞️</div>
                        <p className="text-gray-600">No banners added yet</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Upload your first banner to get started
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* POSTER MODE (unchanged) */}
          {mode === "poster" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-bold mb-4 text-gray-800">Add Trendy Poster</h2>
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6">
                  <form onSubmit={(e) => { e.preventDefault(); handleAddMedia('poster'); }}>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Upload Poster Image
                        <span className="text-xs text-gray-500 ml-2">(Recommended: 600×800 pixels)</span>
                      </label>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-amber-400 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          required
                          className="hidden"
                          id="poster-upload"
                        />
                        <label htmlFor="poster-upload" className="cursor-pointer block">
                          {imagePreview ? (
                            <div>
                              <div className="flex justify-center bg-white p-4 rounded-lg">
                                <img
                                  src={imagePreview}
                                  alt="Poster preview"
                                  className="object-cover rounded-lg shadow-md"
                                  style={{ aspectRatio: "3/4", width: "50%" }}
                                />
                              </div>
                              <span className="text-amber-600 hover:text-amber-800 mt-4 inline-block">
                                Change Image
                              </span>
                            </div>
                          ) : (
                            <div className="py-8">
                              <div className="text-4xl mb-2">🥐</div>
                              <p className="text-gray-600">Click to upload poster</p>
                              <p className="text-sm text-gray-500 mt-1">
                                Vertical images work best • JPG, PNG, or WebP
                              </p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Display Position *
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className={`flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${mediaForm.displayPosition === "Top" ? "bg-amber-100 border-amber-500" : "hover:bg-gray-50"}`}>
                          <input
                            type="radio"
                            name="displayPosition"
                            value="Top"
                            checked={mediaForm.displayPosition === "Top"}
                            onChange={handleMediaFormChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <div className="text-2xl mb-1">⬆️</div>
                            <span className="font-medium">Top</span>
                            <p className="text-xs text-gray-500 mt-1">Appears at the top</p>
                          </div>
                        </label>
                        <label className={`flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all ${mediaForm.displayPosition === "Middle" ? "bg-amber-100 border-amber-500" : "hover:bg-gray-50"}`}>
                          <input
                            type="radio"
                            name="displayPosition"
                            value="Middle"
                            checked={mediaForm.displayPosition === "Middle"}
                            onChange={handleMediaFormChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <div className="text-2xl mb-1">⚡</div>
                            <span className="font-medium">Middle</span>
                            <p className="text-xs text-gray-500 mt-1">Appears in the middle</p>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="flex items-center cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            name="active"
                            checked={mediaForm.active}
                            onChange={handleMediaFormChange}
                            className="sr-only"
                          />
                          <div className={`block w-14 h-8 rounded-full ${mediaForm.active ? 'bg-amber-500' : 'bg-gray-300'}`}></div>
                          <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${mediaForm.active ? 'translate-x-6' : ''}`}></div>
                        </div>
                        <div className="ml-3">
                          <span className="font-medium text-gray-700">Active Status</span>
                          <p className="text-sm text-gray-500">
                            {mediaForm.active ? "Poster will be visible to users" : "Poster will be hidden from users"}
                          </p>
                        </div>
                      </label>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={uploading || !imageFile}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {uploading ? "Uploading..." : "➕ Add Poster"}
                    </button>
                  </form>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Manage Posters</h2>
                  <span className="text-sm text-gray-600">
                    Active: <span className="font-bold text-green-600">{stats.activePosters}</span> / Total: {posters.length}
                  </span>
                </div>
                
                {loadingMedia ? (
                  <div className="text-center py-12">
                    <LoadingSpinner size="lg" />
                    <p className="text-gray-600 mt-3">Loading posters...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                    {posters.map((poster) => (
                      <div
                        key={poster.id}
                        className="border rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                      >
                        <div className="relative group">
                          <img
                            src={poster.imageUrl}
                            alt="Poster"
                            className="w-full object-cover"
                            style={{ aspectRatio: "3/4" }}
                          />
                          <div className="absolute top-2 right-2 flex gap-1">
                            <span
                              className={`px-2 py-1 rounded text-xs font-bold ${
                                poster.active
                                  ? "bg-green-500 text-white shadow"
                                  : "bg-gray-500 text-white"
                              }`}
                            >
                              {poster.active ? "ON" : "OFF"}
                            </span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-bold ${
                                poster.displayPosition === "Top" 
                                  ? "bg-blue-500 text-white" 
                                  : "bg-amber-500 text-white"
                              }`}
                            >
                              {poster.displayPosition === "Top" ? "TOP" : "MID"}
                            </span>
                          </div>
                        </div>
                        
                        <div className="p-3 bg-gray-50">
                          <div className="grid grid-cols-2 gap-2 mb-2">
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Position</p>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => updateMediaPosition(poster, 'poster', 'Top')}
                                  className={`flex-1 py-1 text-xs rounded ${poster.displayPosition === 'Top' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                  Top
                                </button>
                                <button
                                  onClick={() => updateMediaPosition(poster, 'poster', 'Middle')}
                                  className={`flex-1 py-1 text-xs rounded ${poster.displayPosition === 'Middle' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                  Middle
                                </button>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Status</p>
                              <button
                                onClick={() => toggleMediaStatus(poster, 'poster')}
                                className={`w-full py-1 text-xs rounded font-semibold ${
                                  poster.active
                                    ? "bg-yellow-500 text-white hover:bg-yellow-600"
                                    : "bg-green-500 text-white hover:bg-green-600"
                                }`}
                              >
                                {poster.active ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: "Delete Poster",
                                message: "Are you sure you want to delete this poster? This action cannot be undone.",
                                onConfirm: () => handleDeleteMedia(poster, 'poster'),
                                type: "delete"
                              });
                            }}
                            className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-2 rounded-lg font-semibold hover:from-red-600 hover:to-red-700 text-sm mt-2"
                          >
                            Delete
                          </button>
                          <div className="text-xs text-gray-500 mt-2">
                            Added: {new Date(poster.createdAt?.toDate()).toLocaleDateString()} • 
                            Position: {poster.displayPosition || "Top"}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {posters.length === 0 && (
                      <div className="col-span-2 text-center py-12 border rounded-xl">
                        <div className="text-5xl mb-4">🎨</div>
                        <p className="text-gray-600">No posters added yet</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Upload your first poster to showcase trending items
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRODUCT MENU IMAGES MODE */}
          {mode === "productMenu" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-bold mb-2 text-gray-800">Product Menu Images</h2>
                <p className="text-sm text-gray-600 mb-4">Upload menu posters such as Tea Time, Plum Cake, Jar Cake, Cookies, Muffins and Cupcakes.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Menu Title</label>
                    <input
                      value={productMenuForm.title}
                      onChange={(event) => setProductMenuForm((previous) => ({ ...previous, title: event.target.value }))}
                      placeholder="e.g., Tea Time Treats"
                      className="w-full border px-4 py-3 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={productMenuForm.category}
                      onChange={(event) => setProductMenuForm((previous) => ({ ...previous, category: event.target.value }))}
                      className="w-full border px-4 py-3 rounded-lg"
                    >
                      {["Cakes", "Cookies", "Cupcakes", "Muffins", "Jar Cakes", "Tea Time", "Plum Cake", "Pastries", "Desserts"].map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" id="product-menu-upload" />
                  <label htmlFor="product-menu-upload" className="cursor-pointer block">
                    {imagePreview ? (
                      <div>
                        <img src={imagePreview} alt="Product menu preview" className="w-full max-h-96 object-contain rounded-lg mb-4" />
                        <span className="text-pink-600">Change Menu Image</span>
                      </div>
                    ) : (
                      <div className="py-8">
                        <div className="text-4xl mb-2">🧾</div>
                        <p className="text-gray-600">Click to upload product menu image</p>
                        <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WebP • Full menu poster works best</p>
                      </div>
                    )}
                  </label>
                </div>
                <button type="button" onClick={handleAddProductMenu} disabled={uploading || !imageFile} className="w-full mt-5 bg-gradient-to-r from-pink-600 to-rose-600 text-white py-3 rounded-lg font-semibold disabled:opacity-60">
                  {uploading ? "Uploading..." : "Add & Activate Menu Image"}
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Manage Menu Images</h2>
                  <span className="text-sm text-gray-600">Active: <span className="font-bold text-green-600">{stats.activeProductMenus}</span></span>
                </div>
                {loadingMedia ? (
                  <div className="text-center py-12"><LoadingSpinner size="lg" /></div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                    {productMenus.map((item) => (
                      <div key={item.id} className="border rounded-xl overflow-hidden bg-white">
                        <div className="relative p-3 bg-gray-50">
                          <img src={item.imageUrl} alt={item.title || "Product menu"} className="w-full h-56 object-contain rounded-lg bg-white" />
                          <span className={`absolute top-5 right-5 px-2 py-1 rounded-full text-xs font-bold ${item.active ? "bg-green-500 text-white" : "bg-gray-500 text-white"}`}>{item.active ? "ACTIVE" : "INACTIVE"}</span>
                        </div>
                        <div className="px-3 pt-2 text-sm font-semibold text-gray-800">{item.title}</div>
                        <div className="px-3 pb-3 text-xs text-gray-500">{item.category}</div>
                        <div className="p-3 pt-0 space-y-2">
                          <button type="button" onClick={() => toggleProductMenu(item)} className={`w-full py-2 rounded-lg text-sm font-semibold ${item.active ? "bg-yellow-500 text-white" : "bg-green-500 text-white"}`}>{item.active ? "Deactivate" : "Activate"}</button>
                          <button type="button" onClick={() => setConfirmModal({ isOpen: true, title: "Delete Product Menu", message: "Delete this menu image?", onConfirm: () => handleDeleteProductMenu(item), type: "delete" })} className="w-full bg-red-600 text-white py-2 rounded-lg text-sm font-semibold">Delete</button>
                        </div>
                      </div>
                    ))}
                    {productMenus.length === 0 && (
                      <div className="col-span-2 text-center py-12 border rounded-xl">
                        <div className="text-5xl mb-4">🧾</div>
                        <p className="text-gray-600">No product menu images uploaded yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABOUT US IMAGE MODE */}
          {mode === "about" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-bold mb-2 text-gray-800">About Us Page Image</h2>
                <p className="text-sm text-gray-600 mb-4">Upload the image shown in the left side of the About page story section.</p>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" id="about-page-image-upload" />
                  <label htmlFor="about-page-image-upload" className="cursor-pointer block">
                    {imagePreview ? (
                      <div>
                        <img src={imagePreview} alt="About Us preview" className="w-full max-h-96 object-contain rounded-lg mb-4" />
                        <span className="text-pink-600">Change Image</span>
                      </div>
                    ) : (
                      <div className="py-8">
                        <div className="text-4xl mb-2">💝</div>
                        <p className="text-gray-600">Click to upload About Us image</p>
                        <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WebP • 5MB maximum</p>
                      </div>
                    )}
                  </label>
                </div>
                <button type="button" onClick={handleAddAboutImage} disabled={uploading || !imageFile} className="w-full mt-5 bg-gradient-to-r from-pink-600 to-rose-600 text-white py-3 rounded-lg font-semibold disabled:opacity-60">
                  {uploading ? "Uploading..." : "Upload & Activate About Image"}
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Manage About Images</h2>
                  <span className="text-sm text-gray-600">Active: <span className="font-bold text-green-600">{stats.activeAboutImages}</span></span>
                </div>
                {loadingMedia ? (
                  <div className="text-center py-12"><LoadingSpinner size="lg" /></div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                    {aboutImages.map((item) => (
                      <div key={item.id} className="border rounded-xl overflow-hidden bg-white">
                        <div className="relative p-3 bg-gray-50">
                          <img src={item.imageUrl} alt="About Us" className="w-full h-56 object-contain rounded-lg bg-white" />
                          <span className={`absolute top-5 right-5 px-2 py-1 rounded-full text-xs font-bold ${item.active ? "bg-green-500 text-white" : "bg-gray-500 text-white"}`}>{item.active ? "ACTIVE" : "INACTIVE"}</span>
                        </div>
                        <div className="p-3 space-y-2">
                          <button type="button" onClick={() => toggleAboutImage(item)} className={`w-full py-2 rounded-lg text-sm font-semibold ${item.active ? "bg-yellow-500 text-white" : "bg-green-500 text-white"}`}>{item.active ? "Deactivate" : "Activate"}</button>
                          <button type="button" onClick={() => setConfirmModal({ isOpen: true, title: "Delete About Us Image", message: "Delete this About Us image?", onConfirm: () => handleDeleteAboutImage(item), type: "delete" })} className="w-full bg-red-600 text-white py-2 rounded-lg text-sm font-semibold">Delete</button>
                        </div>
                      </div>
                    ))}
                    {aboutImages.length === 0 && (
                      <div className="col-span-2 text-center py-12 border rounded-xl">
                        <div className="text-5xl mb-4">💝</div>
                        <p className="text-gray-600">No About Us images uploaded yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FIND US IMAGE MODE */}
          {mode === "findUs" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-bold mb-2 text-gray-800">Find Us Page Image</h2>
                <p className="text-sm text-gray-600 mb-4">Upload the circular bakery image shown beside the Find Us map and contact cards.</p>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" id="find-us-image-upload" />
                  <label htmlFor="find-us-image-upload" className="cursor-pointer block">
                    {imagePreview ? (
                      <div>
                        <img src={imagePreview} alt="Find Us preview" className="w-56 h-56 mx-auto object-cover rounded-full mb-4" />
                        <span className="text-emerald-600">Change Image</span>
                      </div>
                    ) : (
                      <div className="py-8">
                        <div className="text-4xl mb-2">📍</div>
                        <p className="text-gray-600">Click to upload the Find Us image</p>
                        <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WebP • Square image works best</p>
                      </div>
                    )}
                  </label>
                </div>
                <button type="button" onClick={handleAddFindUsImage} disabled={uploading || !imageFile} className="w-full mt-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-lg font-semibold disabled:opacity-60">
                  {uploading ? "Uploading..." : "Upload & Activate Find Us Image"}
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Manage Find Us Images</h2>
                  <span className="text-sm text-gray-600">Active: <span className="font-bold text-green-600">{stats.activeFindUsImages}</span></span>
                </div>
                {loadingMedia ? (
                  <div className="text-center py-12"><LoadingSpinner size="lg" /></div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                    {findUsImages.map((item) => (
                      <div key={item.id} className="border rounded-xl overflow-hidden bg-white">
                        <div className="relative p-4 bg-gray-50">
                          <img src={item.imageUrl} alt="Find Us" className="w-full h-56 object-cover rounded-lg" />
                          <span className={`absolute top-6 right-6 px-2 py-1 rounded-full text-xs font-bold ${item.active ? "bg-green-500 text-white" : "bg-gray-500 text-white"}`}>{item.active ? "ACTIVE" : "INACTIVE"}</span>
                        </div>
                        <div className="p-3 space-y-2">
                          <button type="button" onClick={() => toggleFindUsImage(item)} className={`w-full py-2 rounded-lg text-sm font-semibold ${item.active ? "bg-yellow-500 text-white" : "bg-green-500 text-white"}`}>{item.active ? "Deactivate" : "Activate"}</button>
                          <button type="button" onClick={() => setConfirmModal({ isOpen: true, title: "Delete Find Us Image", message: "Delete this Find Us image?", onConfirm: () => handleDeleteFindUsImage(item), type: "delete" })} className="w-full bg-red-600 text-white py-2 rounded-lg text-sm font-semibold">Delete</button>
                        </div>
                      </div>
                    ))}
                    {findUsImages.length === 0 && (
                      <div className="col-span-2 text-center py-12 border rounded-xl">
                        <div className="text-5xl mb-4">📍</div>
                        <p className="text-gray-600">No Find Us images uploaded yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Admin Dashboard • So Fresh Bakery • {new Date().getFullYear()}</p>
          <p className="mt-1">
            Session will expire after 30 minutes of inactivity
          </p>
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
      />
    </div>
  );
};

export default ProductManager;