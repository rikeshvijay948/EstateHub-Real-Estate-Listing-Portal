/**
 * EstateHub - Storage Manager
 * Handles all CRUD operations and data synchronization using JavaScript localStorage.
 */

const STORAGE_KEYS = {
  PROPERTIES: "estatehub_properties",
  USERS: "estatehub_users",
  CURRENT_USER: "estatehub_current_user",
  FAVORITES: "estatehub_favorites",
  INQUIRIES: "estatehub_inquiries",
  COMPARE: "estatehub_compare",
  REVIEWS: "estatehub_reviews",
  RECENTLY_VIEWED: "estatehub_recently_viewed",
  TOURS: "estatehub_tours",
  AREA_UNIT: "estatehub_area_unit",
  SAVED_SEARCHES: "estatehub_saved_searches",
  PRICE_ALERTS: "estatehub_price_alerts",
  WISHLIST_NOTES: "estatehub_wishlist_notes"
};

const StorageManager = {
  /**
   * Initializes local storage with sample data if not already present.
   */
  init() {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.PROPERTIES)) {
        localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(INITIAL_PROPERTIES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(INITIAL_FAVORITES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.INQUIRIES)) {
        localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(INITIAL_INQUIRIES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.REVIEWS) && typeof INITIAL_REVIEWS !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.TOURS) && typeof INITIAL_TOURS !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(INITIAL_TOURS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SAVED_SEARCHES) && typeof INITIAL_SAVED_SEARCHES !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(INITIAL_SAVED_SEARCHES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.PRICE_ALERTS) && typeof INITIAL_PRICE_ALERTS !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(INITIAL_PRICE_ALERTS));
      }
    } catch (e) {
      console.error("Error initializing EstateHub Storage:", e);
    }
  },

  /* ==========================================================
     PROPERTIES CRUD
     ========================================================== */

  /**
   * Retrieves all properties from localStorage.
   * @returns {Array} Array of property objects
   */
  getProperties() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading properties from storage:", e);
      return INITIAL_PROPERTIES || [];
    }
  },

  /**
   * Retrieves a single property by its unique ID.
   * @param {string} id
   * @returns {Object|null}
   */
  getPropertyById(id) {
    if (!id) return null;
    const properties = this.getProperties();
    return properties.find(p => String(p.id) === String(id)) || null;
  },

  /**
   * Saves a new property.
   * @param {Object} propertyData
   * @returns {Object} Created property
   */
  addProperty(propertyData) {
    const properties = this.getProperties();
    const newProperty = {
      ...propertyData,
      id: "prop-" + Date.now(),
      createdAt: new Date().toISOString()
    };
    properties.unshift(newProperty);
    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
    return newProperty;
  },

  /**
   * Updates an existing property.
   * @param {string} id
   * @param {Object} updatedData
   * @returns {Object|null}
   */
  updateProperty(id, updatedData) {
    const properties = this.getProperties();
    const index = properties.findIndex(p => String(p.id) === String(id));
    if (index === -1) return null;

    properties[index] = {
      ...properties[index],
      ...updatedData,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
    return properties[index];
  },

  /**
   * Deletes a property by ID.
   * @param {string} id
   * @returns {boolean}
   */
  deleteProperty(id) {
    const properties = this.getProperties();
    const filtered = properties.filter(p => String(p.id) !== String(id));
    if (filtered.length === properties.length) return false;

    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(filtered));
    // Also remove from favorites if present
    this.removeFavorite(id);
    return true;
  },

  /* ==========================================================
     FAVORITES MANAGEMENT
     ========================================================== */

  /**
   * Returns list of favorite property IDs.
   * @returns {Array<string>}
   */
  getFavorites() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading favorites:", e);
      return [];
    }
  },

  /**
   * Checks if a property ID is in favorites.
   * @param {string} id
   * @returns {boolean}
   */
  isFavorite(id) {
    const favs = this.getFavorites();
    return favs.includes(String(id));
  },

  /**
   * Toggles favorite state of a property.
   * @param {string} id
   * @returns {boolean} true if now favorited, false if removed
   */
  toggleFavorite(id) {
    const favs = this.getFavorites();
    const strId = String(id);
    const index = favs.indexOf(strId);
    let isFav = false;

    if (index > -1) {
      favs.splice(index, 1);
      isFav = false;
    } else {
      favs.push(strId);
      isFav = true;
    }

    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
    // Dispatch custom event for cross-component reactive updates
    window.dispatchEvent(new CustomEvent("favoritesUpdated", { detail: { id: strId, isFavorite: isFav } }));
    return isFav;
  },

  /**
   * Removes a property from favorites.
   * @param {string} id
   */
  removeFavorite(id) {
    const favs = this.getFavorites();
    const filtered = favs.filter(favId => String(favId) !== String(id));
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent("favoritesUpdated", { detail: { id, isFavorite: false } }));
  },

  /**
   * Returns full property objects of all favorited items.
   * @returns {Array<Object>}
   */
  getFavoriteProperties() {
    const favIds = this.getFavorites();
    const properties = this.getProperties();
    return properties.filter(p => favIds.includes(String(p.id)));
  },

  /* ==========================================================
     USERS & AUTHENTICATION
     ========================================================== */

  /**
   * Returns all registered users.
   * @returns {Array}
   */
  getUsers() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Finds a user by email.
   * @param {string} email
   * @returns {Object|null}
   */
  getUserByEmail(email) {
    if (!email) return null;
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
  },

  /**
   * Adds a new user.
   * @param {Object} userData
   * @returns {Object}
   */
  addUser(userData) {
    const users = this.getUsers();
    const newUser = {
      id: "user-" + Date.now(),
      fullName: userData.fullName,
      email: userData.email.trim().toLowerCase(),
      phone: userData.phone || "",
      password: userData.password,
      role: userData.role || "buyer",
      avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.fullName)}&background=2563eb&color=fff`,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  /**
   * Returns the currently logged in user or null.
   * @returns {Object|null}
   */
  getCurrentUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Sets current active user session.
   * @param {Object} user
   */
  setCurrentUser(user) {
    if (user) {
      const safeUser = { ...user };
      delete safeUser.password; // Do not keep raw password in session object
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(safeUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
    window.dispatchEvent(new CustomEvent("authStateChanged", { detail: { user } }));
  },

  /**
   * Clears logged in session.
   */
  clearCurrentUser() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.dispatchEvent(new CustomEvent("authStateChanged", { detail: { user: null } }));
  },

  /* ==========================================================
     INQUIRIES / LEADS MANAGEMENT
     ========================================================== */

  /**
   * Returns all property inquiries.
   * @returns {Array}
   */
  getInquiries() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INQUIRIES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Adds an inquiry to storage.
   * @param {Object} inquiry
   * @returns {Object}
   */
  addInquiry(inquiry) {
    const inquiries = this.getInquiries();
    const newInquiry = {
      id: "inq-" + Date.now(),
      propertyId: inquiry.propertyId || "",
      propertyTitle: inquiry.propertyTitle || "General Inquiry",
      propertyPrice: inquiry.propertyPrice || 0,
      propertyImage: inquiry.propertyImage || "",
      senderName: inquiry.senderName,
      senderEmail: inquiry.senderEmail,
      senderPhone: inquiry.senderPhone || "",
      message: inquiry.message,
      status: "new",
      createdAt: new Date().toISOString()
    };
    inquiries.unshift(newInquiry);
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(inquiries));
    return newInquiry;
  },

  /**
   * Deletes an inquiry by ID.
   * @param {string} id
   * @returns {boolean}
   */
  deleteInquiry(id) {
    const inquiries = this.getInquiries();
    const filtered = inquiries.filter(i => String(i.id) !== String(id));
    if (filtered.length === inquiries.length) return false;
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(filtered));
    return true;
  },

  /**
   * Marks inquiry status (e.g., 'new', 'contacted', 'resolved').
   */
  updateInquiryStatus(id, status) {
    const inquiries = this.getInquiries();
    const index = inquiries.findIndex(i => String(i.id) === String(id));
    if (index === -1) return false;
    inquiries[index].status = status;
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(inquiries));
    return true;
  },

  /* ==========================================================
     PROPERTY COMPARISON
     ========================================================== */

  /**
   * Returns list of property IDs in comparison queue.
   * @returns {Array<string>}
   */
  getComparison() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPARE);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Checks if property is in comparison queue.
   * @param {string} id
   * @returns {boolean}
   */
  isCompared(id) {
    const list = this.getComparison();
    return list.includes(String(id));
  },

  /**
   * Toggles property in comparison queue (max 3).
   * @param {string} id
   * @returns {{ success: boolean, isCompared: boolean, message?: string }}
   */
  toggleCompare(id) {
    const list = this.getComparison();
    const strId = String(id);
    const index = list.indexOf(strId);

    if (index > -1) {
      list.splice(index, 1);
      localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent("comparisonUpdated", { detail: { id: strId, isCompared: false, list } }));
      return { success: true, isCompared: false };
    } else {
      if (list.length >= 3) {
        return { success: false, isCompared: false, message: "You can compare up to 3 properties at a time." };
      }
      list.push(strId);
      localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent("comparisonUpdated", { detail: { id: strId, isCompared: true, list } }));
      return { success: true, isCompared: true };
    }
  },

  /**
   * Clears comparison queue.
   */
  clearComparison() {
    localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify([]));
    window.dispatchEvent(new CustomEvent("comparisonUpdated", { detail: { list: [] } }));
  },

  /**
   * Returns property objects for comparison.
   * @returns {Array<Object>}
   */
  getComparedProperties() {
    const ids = this.getComparison();
    const properties = this.getProperties();
    return properties.filter(p => ids.includes(String(p.id)));
  },

  /* ==========================================================
     PROPERTY REVIEWS & RATINGS
     ========================================================== */

  /**
   * Retrieves reviews optionally filtered by property ID.
   * @param {string} [propertyId]
   * @returns {Array}
   */
  getReviews(propertyId) {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REVIEWS);
      const reviews = data ? JSON.parse(data) : [];
      if (propertyId) {
        return reviews.filter(r => String(r.propertyId) === String(propertyId));
      }
      return reviews;
    } catch (e) {
      return [];
    }
  },

  /**
   * Adds a new customer review to localStorage.
   * @param {string} propertyId
   * @param {Object} reviewData
   * @returns {Object}
   */
  addReview(propertyId, reviewData) {
    const reviews = this.getReviews();
    const newReview = {
      id: "rev-" + Date.now(),
      propertyId: String(propertyId),
      author: reviewData.author.trim(),
      email: (reviewData.email || "").trim(),
      rating: Number(reviewData.rating) || 5,
      title: reviewData.title ? reviewData.title.trim() : "Verified Property Review",
      comment: reviewData.comment.trim(),
      createdAt: new Date().toISOString()
    };
    reviews.unshift(newReview);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
    window.dispatchEvent(new CustomEvent("reviewsUpdated", { detail: { propertyId: String(propertyId), review: newReview } }));
    return newReview;
  },

  /* ==========================================================
     RECENTLY VIEWED PROPERTIES
     ========================================================== */

  /**
   * Retrieves array of recently viewed property IDs (up to max 8).
   * @returns {Array<string>}
   */
  getRecentlyViewed() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Adds a property ID to recently viewed (most recent first, max 8, deduplicated).
   * @param {string} id
   */
  addRecentlyViewed(id) {
    if (!id) return;
    const strId = String(id);
    let list = this.getRecentlyViewed().filter(item => String(item) !== strId);
    list.unshift(strId);
    if (list.length > 8) {
      list = list.slice(0, 8);
    }
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("recentlyViewedUpdated", { detail: { id: strId, list } }));
  },

  /**
   * Clears recently viewed properties.
   */
  clearRecentlyViewed() {
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify([]));
    window.dispatchEvent(new CustomEvent("recentlyViewedUpdated", { detail: { list: [] } }));
  },

  /**
   * Returns full property objects of recently viewed items.
   * @returns {Array<Object>}
   */
  getRecentlyViewedProperties() {
    const ids = this.getRecentlyViewed();
    const allProps = this.getProperties();
    return ids
      .map(id => allProps.find(p => String(p.id) === String(id)))
      .filter(Boolean);
  },

  /* ==========================================================
     SITE VISIT TOURS & BOOKINGS
     ========================================================== */

  /**
   * Retrieves all scheduled site visit tours.
   * @returns {Array}
   */
  getTours() {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TOURS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Adds a new scheduled site visit tour.
   * @param {Object} tourData
   * @returns {Object}
   */
  addTour(tourData) {
    const tours = this.getTours();
    const newTour = {
      id: "tour-" + Date.now(),
      propertyId: String(tourData.propertyId || ""),
      propertyTitle: tourData.propertyTitle || "Scheduled Property Visit",
      propertyPrice: tourData.propertyPrice || 0,
      propertyImage: tourData.propertyImage || "",
      clientName: (tourData.clientName || "").trim(),
      clientEmail: (tourData.clientEmail || "").trim(),
      clientPhone: (tourData.clientPhone || "").trim(),
      tourType: tourData.tourType || "in_person",
      tourDate: tourData.tourDate || new Date().toISOString().split("T")[0],
      timeSlot: tourData.timeSlot || "11:00 AM - 12:30 PM",
      notes: (tourData.notes || "").trim(),
      status: "confirmed",
      createdAt: new Date().toISOString()
    };
    tours.unshift(newTour);
    localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(tours));
    window.dispatchEvent(new CustomEvent("toursUpdated", { detail: { tour: newTour } }));
    return newTour;
  },

  /**
   * Updates status of a scheduled tour.
   * @param {string} id
   * @param {string} status 'confirmed' | 'completed' | 'cancelled'
   */
  updateTourStatus(id, status) {
    const tours = this.getTours();
    const index = tours.findIndex(t => String(t.id) === String(id));
    if (index > -1) {
      tours[index].status = status;
      localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(tours));
      window.dispatchEvent(new CustomEvent("toursUpdated", { detail: { id, status } }));
    }
  },

  /**
   * Deletes a scheduled tour.
   * @param {string} id
   */
  deleteTour(id) {
    const tours = this.getTours();
    const filtered = tours.filter(t => String(t.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent("toursUpdated", { detail: { id } }));
  },

  /* ==========================================================
     MEASUREMENT UNIT SETTINGS
     ========================================================== */
  getAreaUnit() {
    return localStorage.getItem(STORAGE_KEYS.AREA_UNIT) || "sqft";
  },

  setAreaUnit(unit) {
    localStorage.setItem(STORAGE_KEYS.AREA_UNIT, unit);
  },

  /* ==========================================================
     SAVED SEARCHES CRUD
     ========================================================== */
  getSavedSearches() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_SEARCHES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading saved searches:", e);
      return [];
    }
  },

  addSavedSearch(searchData) {
    const searches = this.getSavedSearches();
    const newSearch = {
      id: "search-" + Date.now(),
      title: searchData.title || "Custom Search Alert",
      filters: searchData.filters || {},
      queryString: searchData.queryString || "",
      frequency: searchData.frequency || "instant",
      createdAt: new Date().toISOString()
    };
    searches.unshift(newSearch);
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searches));
    window.dispatchEvent(new CustomEvent("savedSearchesUpdated", { detail: newSearch }));
    return newSearch;
  },

  deleteSavedSearch(id) {
    const searches = this.getSavedSearches();
    const filtered = searches.filter(s => String(s.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent("savedSearchesUpdated", { detail: { id } }));
  },

  /* ==========================================================
     PRICE DROP ALERTS CRUD
     ========================================================== */
  getPriceAlerts() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRICE_ALERTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading price alerts:", e);
      return [];
    }
  },

  hasPriceAlert(propertyId, userEmail) {
    if (!propertyId) return false;
    const alerts = this.getPriceAlerts();
    return alerts.some(a => String(a.propertyId) === String(propertyId) && (!userEmail || a.userEmail === userEmail));
  },

  addPriceAlert(alertData) {
    const alerts = this.getPriceAlerts();
    const newAlert = {
      id: "alert-" + Date.now(),
      propertyId: alertData.propertyId,
      propertyTitle: alertData.propertyTitle || "Untitled Property",
      propertyPrice: Number(alertData.propertyPrice) || 0,
      propertyImage: alertData.propertyImage || "",
      propertyCity: alertData.propertyCity || "",
      userEmail: alertData.userEmail || "",
      userPhone: alertData.userPhone || "",
      threshold: alertData.threshold || "any",
      thresholdLabel: alertData.thresholdLabel || "Any Price Drop",
      targetPrice: Number(alertData.targetPrice) || Number(alertData.propertyPrice) || 0,
      notificationMethod: alertData.notificationMethod || "email_whatsapp",
      status: "active",
      createdAt: new Date().toISOString()
    };
    alerts.unshift(newAlert);
    localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(alerts));
    window.dispatchEvent(new CustomEvent("priceAlertsUpdated", { detail: newAlert }));
    return newAlert;
  },

  deletePriceAlert(id) {
    const alerts = this.getPriceAlerts();
    const filtered = alerts.filter(a => String(a.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent("priceAlertsUpdated", { detail: { id } }));
  },

  /* ==========================================================
     WISHLIST NOTES CRUD
     ========================================================== */
  getWishlistNotes() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WISHLIST_NOTES);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error("Error reading wishlist notes:", e);
      return {};
    }
  },

  getWishlistNote(propertyId) {
    if (!propertyId) return null;
    const notes = this.getWishlistNotes();
    return notes[String(propertyId)] || null;
  },

  saveWishlistNote(propertyId, noteText, priorityTag = "Shortlisted") {
    if (!propertyId) return null;
    const notes = this.getWishlistNotes();
    const trimmed = (noteText || "").trim();
    if (!trimmed && (!priorityTag || priorityTag === "Shortlisted")) {
      delete notes[String(propertyId)];
    } else {
      notes[String(propertyId)] = {
        text: trimmed,
        tag: priorityTag || "Shortlisted",
        updatedAt: new Date().toISOString()
      };
    }
    localStorage.setItem(STORAGE_KEYS.WISHLIST_NOTES, JSON.stringify(notes));
    window.dispatchEvent(new CustomEvent("wishlistNotesUpdated", { detail: { propertyId } }));
    return notes[String(propertyId)] || null;
  },

  /* ==========================================================
     DATA RESET & REFRESH
     ========================================================== */

  /**
   * Resets local storage to default initial dataset.
   */
  resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(INITIAL_PROPERTIES));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(INITIAL_FAVORITES));
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(INITIAL_INQUIRIES));
    if (typeof INITIAL_REVIEWS !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
    }
    if (typeof INITIAL_TOURS !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(INITIAL_TOURS));
    }
    if (typeof INITIAL_SAVED_SEARCHES !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(INITIAL_SAVED_SEARCHES));
    }
    if (typeof INITIAL_PRICE_ALERTS !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(INITIAL_PRICE_ALERTS));
    }
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify([]));
    window.location.reload();
  }
};

// Auto-run storage initialization when script loads
StorageManager.init();
