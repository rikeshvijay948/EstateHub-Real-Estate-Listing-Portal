/**
 * EstateHub - Core Application & Global UI Components
 * Provides shared utilities, dynamic navbar/footer behavior, toast notifications, modals, and property card generation.
 * Optimized for GitHub Pages & Localhost deployments.
 */

const App = {
  /**
   * Global initialization
   */
  init() {
    this.setupTheme();
    this.setupCurrencySelector();
    this.setupAreaUnitSelector();
    this.setupNavbar();
    this.updateNavBadges();
    this.setupToasts();
    this.setupModals();
    this.setupMobileMenu();
    this.setupCompareDock();
    this.setupConciergeWidget();
    this.setupCommandPalette();
    this.setupBackToTop();

    // Listen to favorites update to update header badge dynamically
    window.addEventListener("favoritesUpdated", () => {
      this.updateNavBadges();
    });

    // Listen to auth changes
    window.addEventListener("authStateChanged", () => {
      this.setupNavbar();
    });

    // Refresh dynamic views when currency or area unit changes
    const handleUnitOrCurrencyChange = () => {
      if (typeof PropertiesController !== "undefined" && typeof PropertiesController.render === "function") {
        PropertiesController.render();
      }
      if (typeof PropertyDetailsController !== "undefined" && PropertyDetailsController.property) {
        PropertyDetailsController.renderDetails();
      }
      if (typeof renderFavoritesGrid === "function") {
        renderFavoritesGrid();
      }
      if (typeof renderHomeFeatured === "function") {
        renderHomeFeatured();
      }
      if (typeof DashboardController !== "undefined" && typeof DashboardController.renderPropertiesTable === "function") {
        DashboardController.renderPropertiesTable();
      }
      const homeRecent = document.getElementById("homeRecentlyViewedGrid");
      if (homeRecent) {
        this.renderRecentlyViewedGrid("homeRecentlyViewedGrid", "homeRecentlyViewedSection");
      }
      const detailRecent = document.getElementById("recentlyViewedGrid");
      if (detailRecent && typeof PropertyDetailsController !== "undefined" && PropertyDetailsController.property) {
        this.renderRecentlyViewedGrid("recentlyViewedGrid", "recentlyViewedSection", PropertyDetailsController.property.id);
      }
      if (typeof this.openCompareModal === "function") {
        const compModal = document.getElementById("compareModal");
        if (compModal && compModal.classList.contains("active")) {
          this.openCompareModal();
        }
      }
    };

    window.addEventListener("currencyChanged", handleUnitOrCurrencyChange);
    window.addEventListener("areaUnitChanged", handleUnitOrCurrencyChange);
  },

  /**
   * Initializes theme (light / dark) and mounts the toggle button.
   */
  setupTheme() {
    const savedTheme = localStorage.getItem("estatehub_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);

    const navActions = document.querySelector(".nav-actions");
    if (navActions && !document.getElementById("themeToggleBtn")) {
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.id = "themeToggleBtn";
      toggleBtn.className = "theme-toggle-btn";
      toggleBtn.setAttribute("aria-label", "Toggle dark or light mode");
      toggleBtn.setAttribute("title", savedTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
      toggleBtn.innerHTML = this.getThemeIcon(savedTheme);

      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const nextTheme = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem("estatehub_theme", nextTheme);
        toggleBtn.innerHTML = this.getThemeIcon(nextTheme);
        toggleBtn.setAttribute("title", nextTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
        this.showToast(nextTheme === "dark" ? "Dark Mode enabled 🌙" : "Light Mode enabled ☀️", "info", 2000);
      });

      // Insert before mobile hamburger button or at end
      const hamburger = navActions.querySelector(".hamburger-btn");
      if (hamburger) {
        navActions.insertBefore(toggleBtn, hamburger);
      } else {
        navActions.appendChild(toggleBtn);
      }
    }
  },

  /**
   * Returns SVG icon for theme toggle button.
   */
  getThemeIcon(theme) {
    if (theme === "dark") {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>`;
    }
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>`;
  },

  CURRENCIES: {
    INR: { symbol: "₹", rate: 1.0, label: "₹ INR" },
    USD: { symbol: "$", rate: 0.012, label: "$ USD" },
    EUR: { symbol: "€", rate: 0.011, label: "€ EUR" },
    AED: { symbol: "AED ", rate: 0.044, label: "د.إ AED" },
    GBP: { symbol: "£", rate: 0.0095, label: "£ GBP" }
  },

  getCurrency() {
    return localStorage.getItem("estatehub_currency") || "INR";
  },

  setCurrency(curr) {
    if (!this.CURRENCIES[curr]) curr = "INR";
    localStorage.setItem("estatehub_currency", curr);
    this.showToast(`Display currency changed to ${curr}`, "info", 2000);
    window.dispatchEvent(new CustomEvent("currencyChanged", { detail: { currency: curr } }));
  },

  /**
   * Initializes dynamic multi-currency selector in navbar.
   */
  setupCurrencySelector() {
    const navActions = document.querySelector(".nav-actions");
    if (navActions && !document.getElementById("currencySelector")) {
      const select = document.createElement("select");
      select.id = "currencySelector";
      select.className = "currency-select";
      select.setAttribute("aria-label", "Select Currency");
      select.setAttribute("title", "Select Currency Converter");

      const current = this.getCurrency();

      Object.keys(this.CURRENCIES).forEach(key => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = this.CURRENCIES[key].label;
        if (key === current) opt.selected = true;
        select.appendChild(opt);
      });

      select.addEventListener("change", (e) => {
        this.setCurrency(e.target.value);
      });

      // Insert before theme toggle or hamburger
      const themeBtn = document.getElementById("themeToggleBtn");
      if (themeBtn) {
        navActions.insertBefore(select, themeBtn);
      } else {
        const hamburger = navActions.querySelector(".hamburger-btn");
        if (hamburger) {
          navActions.insertBefore(select, hamburger);
        } else {
          navActions.appendChild(select);
        }
      }
    }
  },

  AREA_UNITS: {
    sqft: { label: "sq.ft", factor: 1.0, title: "Square Feet" },
    sqm: { label: "sq.m", factor: 0.092903, title: "Square Meters" },
    sqyd: { label: "sq.yd", factor: 0.111111, title: "Square Yards (Gaj)" }
  },

  getAreaUnit() {
    return localStorage.getItem("estatehub_area_unit") || "sqft";
  },

  setAreaUnit(unit) {
    if (!this.AREA_UNITS[unit]) unit = "sqft";
    localStorage.setItem("estatehub_area_unit", unit);
    this.showToast(`Measurement unit changed to ${this.AREA_UNITS[unit].label}`, "info", 2000);
    window.dispatchEvent(new CustomEvent("areaUnitChanged", { detail: { unit } }));
  },

  setupAreaUnitSelector() {
    const navActions = document.querySelector(".nav-actions");
    if (navActions && !document.getElementById("areaUnitSelector")) {
      const select = document.createElement("select");
      select.id = "areaUnitSelector";
      select.className = "currency-select area-unit-select";
      select.setAttribute("aria-label", "Select Measurement Unit");
      select.setAttribute("title", "Toggle Area Units (sq.ft / sq.m / sq.yd)");

      const current = this.getAreaUnit();

      Object.keys(this.AREA_UNITS).forEach(key => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = this.AREA_UNITS[key].label;
        if (key === current) opt.selected = true;
        select.appendChild(opt);
      });

      select.addEventListener("change", (e) => {
        this.setAreaUnit(e.target.value);
      });

      const currSel = document.getElementById("currencySelector");
      if (currSel && currSel.nextSibling) {
        navActions.insertBefore(select, currSel.nextSibling);
      } else {
        const themeBtn = document.getElementById("themeToggleBtn");
        if (themeBtn) {
          navActions.insertBefore(select, themeBtn);
        } else {
          navActions.appendChild(select);
        }
      }
    }
  },

  /**
   * Formats property area dynamically using user-selected unit (sq.ft, sq.m, sq.yd).
   * @param {number} sqft
   * @returns {string}
   */
  formatArea(sqft) {
    if (isNaN(sqft) || sqft === null || sqft === undefined) return "N/A";
    const num = Number(sqft);
    const unitKey = this.getAreaUnit();
    const unit = this.AREA_UNITS[unitKey] || this.AREA_UNITS.sqft;

    if (unitKey === "sqm") {
      const val = Math.round(num * unit.factor);
      return `${val.toLocaleString()} sq.m`;
    } else if (unitKey === "sqyd") {
      const val = Math.round(num * unit.factor);
      return `${val.toLocaleString()} sq.yd`;
    }
    return `${num.toLocaleString()} sq.ft`;
  },

  /**
   * Formats property price dynamically using the user's chosen currency (INR, USD, EUR, AED, GBP).
   * @param {number} amount - Base price in INR
   * @param {string} listingType - 'sale' or 'rent'
   * @returns {string}
   */
  formatPrice(amount, listingType = "sale") {
    if (isNaN(amount) || amount === null || amount === undefined) return "Price on Request";
    const num = Number(amount);
    const currKey = this.getCurrency();
    const curr = this.CURRENCIES[currKey] || this.CURRENCIES.INR;
    const converted = num * curr.rate;

    if (currKey === "INR") {
      if (listingType === "rent") {
        return `₹${num.toLocaleString("en-IN")} <span class="price-unit">/ month</span>`;
      }

      if (num >= 10000000) {
        const cr = (num / 10000000).toFixed(2).replace(/\.00$/, "");
        return `₹${cr} Cr`;
      } else if (num >= 100000) {
        const lac = (num / 100000).toFixed(2).replace(/\.00$/, "");
        return `₹${lac} Lakhs`;
      } else {
        return `₹${num.toLocaleString("en-IN")}`;
      }
    } else {
      if (listingType === "rent") {
        return `${curr.symbol}${Math.round(converted).toLocaleString()} <span class="price-unit">/ month</span>`;
      }

      if (converted >= 1000000) {
        return `${curr.symbol}${(converted / 1000000).toFixed(2).replace(/\.00$/, "")}M`;
      } else if (converted >= 1000) {
        return `${curr.symbol}${(converted / 1000).toFixed(1).replace(/\.0$/, "")}K`;
      } else {
        return `${curr.symbol}${Math.round(converted).toLocaleString()}`;
      }
    }
  },

  /**
   * Returns a fallback SVG placeholder image data URI when an image fails to load.
   */
  getFallbackImage() {
    return "data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22800%22%20height%3D%22600%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%20600%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e293b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f172a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20fill%3D%22url(%23g)%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20fill%3D%22%2394a3b8%22%20font-family%3D%22system-ui%22%20font-size%3D%2224%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20dy%3D%22.3em%22%3EEstateHub%20Property%20Photo%3C%2Ftext%3E%3C%2Fsvg%3E";
  },

  /**
   * Generates a reusable Property Card HTML string with GitHub Pages compatible relative links.
   * @param {Object} prop
   * @param {Object} options
   * @returns {string} HTML string
   */
  createPropertyCard(prop, options = {}) {
    if (!prop) return "";

    const isFav = StorageManager.isFavorite(prop.id);
    const isCompared = StorageManager.isCompared(prop.id);
    const firstImage = (prop.images && prop.images.length > 0) ? prop.images[0] : this.getFallbackImage();
    const formattedPrice = this.formatPrice(prop.price, prop.listingType);
    const listingLabel = prop.listingType === "rent" ? "For Rent" : "For Sale";
    const listingBadgeClass = prop.listingType === "rent" ? "badge-rent" : "badge-sale";

    return `
      <article class="property-card" data-id="${prop.id}">
        <div class="card-image-wrap">
          <img 
            src="${firstImage}" 
            alt="${prop.title}" 
            class="card-img" 
            loading="lazy"
            onerror="this.onerror=null; this.src='${this.getFallbackImage()}';"
          />
          <div class="card-badges">
            <span class="badge ${listingBadgeClass}">${listingLabel}</span>
            ${prop.featured ? '<span class="badge badge-featured"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> Featured</span>' : ""}
          </div>
          
          <button 
            type="button" 
            class="compare-card-btn ${isCompared ? 'active' : ''}" 
            data-id="${prop.id}" 
            title="${isCompared ? 'Remove from comparison' : 'Compare property'}"
            onclick="App.handleCompareClick(event, '${prop.id}')"
            aria-label="Compare property"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"></path>
            </svg>
            <span>${isCompared ? 'Added' : 'Compare'}</span>
          </button>

          <button 
            type="button" 
            class="fav-btn ${isFav ? 'active' : ''}" 
            data-id="${prop.id}" 
            title="${isFav ? 'Remove from favorites' : 'Save to favorites'}"
            onclick="App.handleFavoriteClick(event, '${prop.id}')"
            aria-label="Favorite property"
          >
            <svg class="heart-icon" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          
          <span class="property-type-tag">${prop.propertyType || "Residential"}</span>
        </div>

        <div class="card-body">
          <div class="card-price-row">
            <div class="card-price">${formattedPrice}</div>
          </div>
          
          <h3 class="card-title">
            <a href="./property-details.html?id=${prop.id}" title="${prop.title}">${prop.title}</a>
          </h3>

          <div class="card-location">
            <svg class="icon-location" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span>${prop.address || prop.city}, ${prop.city}</span>
          </div>

          <div class="card-specs">
            ${prop.bedrooms > 0 ? `
              <div class="spec-item" title="${prop.bedrooms} Bedrooms">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 7v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7"></path>
                  <path d="M3 11h18"></path>
                  <path d="M7 11V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4"></path>
                </svg>
                <span>${prop.bedrooms} Beds</span>
              </div>
            ` : ""}

            ${prop.bathrooms > 0 ? `
              <div class="spec-item" title="${prop.bathrooms} Bathrooms">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z"></path>
                  <path d="M6 12V5a2 2 0 0 1 2-2h3v9"></path>
                </svg>
                <span>${prop.bathrooms} Baths</span>
              </div>
            ` : ""}

            <div class="spec-item" title="${this.formatArea(prop.area)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
              </svg>
              <span>${this.formatArea(prop.area)}</span>
            </div>
          </div>
        </div>

        <div class="card-footer">
          <a href="./property-details.html?id=${prop.id}" class="btn btn-outline btn-sm btn-block">
            View Details
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </a>
          ${options.showRemoveFavorite ? `
            <button class="btn btn-danger-outline btn-sm btn-icon-only" onclick="App.removeFavoriteCard(event, '${prop.id}')" title="Remove from wishlist">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          ` : ""}
        </div>
      </article>
    `;
  },

  /**
   * Handles favorite click on property cards.
   */
  handleFavoriteClick(event, id) {
    event.preventDefault();
    event.stopPropagation();
    const btn = event.currentTarget;
    const isNowFav = StorageManager.toggleFavorite(id);

    if (isNowFav) {
      btn.classList.add("active");
      btn.setAttribute("title", "Remove from favorites");
      btn.querySelector(".heart-icon").setAttribute("fill", "currentColor");
      this.showToast("Property added to your Favorites! ❤️", "success");
    } else {
      btn.classList.remove("active");
      btn.setAttribute("title", "Save to favorites");
      btn.querySelector(".heart-icon").setAttribute("fill", "none");
      this.showToast("Property removed from Favorites.", "info");
    }
  },

  /**
   * Handles compare button click on property cards.
   */
  handleCompareClick(event, id) {
    event.preventDefault();
    event.stopPropagation();
    const result = StorageManager.toggleCompare(id);
    if (!result.success && result.message) {
      this.showToast(result.message, "warning");
      return;
    }

    const buttons = document.querySelectorAll(`.compare-card-btn[data-id="${id}"]`);
    buttons.forEach(btn => {
      const span = btn.querySelector("span");
      if (result.isCompared) {
        btn.classList.add("active");
        btn.setAttribute("title", "Remove from comparison");
        if (span) span.textContent = "Added";
      } else {
        btn.classList.remove("active");
        btn.setAttribute("title", "Compare property");
        if (span) span.textContent = "Compare";
      }
    });

    if (result.isCompared) {
      this.showToast("Property added to comparison dock!", "success");
    } else {
      this.showToast("Property removed from comparison.", "info");
    }
  },

  /**
   * Sets up floating comparison dock and event listener.
   */
  setupCompareDock() {
    let dock = document.getElementById("compareFloatingDock");
    if (!dock) {
      dock = document.createElement("div");
      dock.id = "compareFloatingDock";
      dock.className = "compare-floating-dock";
      dock.style.display = "none";
      document.body.appendChild(dock);
    }

    this.renderCompareDock();

    window.addEventListener("comparisonUpdated", () => {
      this.renderCompareDock();
    });
  },

  /**
   * Renders the floating comparison bar at bottom of screen.
   */
  renderCompareDock() {
    const dock = document.getElementById("compareFloatingDock");
    if (!dock) return;

    const list = StorageManager.getComparedProperties();
    if (list.length === 0) {
      dock.style.display = "none";
      return;
    }

    dock.style.display = "block";
    dock.innerHTML = `
      <div class="compare-dock-inner">
        <div class="compare-dock-info">
          <strong>Compare (${list.length}/3)</strong>
          <span>Select up to 3 properties</span>
        </div>
        <div class="compare-dock-items">
          ${list.map(prop => `
            <div class="compare-dock-item" title="${prop.title}">
              <img src="${(prop.images && prop.images[0]) || this.getFallbackImage()}" alt="${prop.title}" onerror="this.onerror=null; this.src='${this.getFallbackImage()}';" />
              <button type="button" class="compare-dock-remove" onclick="App.removeCompareItem('${prop.id}')" title="Remove property">&times;</button>
            </div>
          `).join("")}
        </div>
        <div class="compare-dock-actions">
          <button type="button" class="btn btn-primary btn-sm" onclick="App.openCompareModal()">
            Compare Now (${list.length})
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="App.clearCompare()" title="Clear queue">
            Clear
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Removes a single property from comparison queue.
   */
  removeCompareItem(id) {
    StorageManager.toggleCompare(id);
    const buttons = document.querySelectorAll(`.compare-card-btn[data-id="${id}"]`);
    buttons.forEach(btn => {
      btn.classList.remove("active");
      btn.setAttribute("title", "Compare property");
      const span = btn.querySelector("span");
      if (span) span.textContent = "Compare";
    });
    this.showToast("Removed from comparison", "info");
  },

  /**
   * Clears the entire comparison queue.
   */
  clearCompare() {
    StorageManager.clearComparison();
    const buttons = document.querySelectorAll(".compare-card-btn");
    buttons.forEach(btn => {
      btn.classList.remove("active");
      btn.setAttribute("title", "Compare property");
      const span = btn.querySelector("span");
      if (span) span.textContent = "Compare";
    });
    this.showToast("Comparison cleared", "info");
  },

  /**
   * Opens side-by-side modal comparison table.
   */
  openCompareModal() {
    const list = StorageManager.getComparedProperties();
    if (list.length < 2) {
      this.showToast("Please select at least 2 properties to compare side-by-side.", "warning");
      return;
    }

    let modal = document.getElementById("compareModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "compareModal";
      modal.className = "modal-backdrop";
      document.body.appendChild(modal);
    }

    const unitKey = this.getAreaUnit();
    const unitInfo = this.AREA_UNITS[unitKey] || this.AREA_UNITS.sqft;

    // Identify lowest price-per-unit-area property (best value)
    let bestValueId = null;
    let lowestRate = Infinity;
    list.forEach(p => {
      if (p.area > 0) {
        const rate = p.price / (p.area * unitInfo.factor);
        if (rate < lowestRate) {
          lowestRate = rate;
          bestValueId = p.id;
        }
      }
    });

    const rows = [
      { label: "Preview", render: p => `<div class="compare-prop-thumb"><img src="${(p.images && p.images[0]) || this.getFallbackImage()}" alt="${p.title}" style="width:100%;height:110px;object-fit:cover;border-radius:var(--radius-md);" /><strong style="display:block;margin-top:0.4rem;font-size:0.85rem;">${p.title}</strong>${String(p.id) === String(bestValueId) ? '<span class="badge badge-rent" style="display:inline-block;margin-top:0.35rem;font-size:0.7rem;font-weight:700;">★ Best Rate / ' + unitInfo.label + '</span>' : ''}<div style="margin-top:0.4rem;"><a href="./property-details.html?id=${p.id}" class="btn btn-primary btn-xs" style="display:inline-block;padding:0.25rem 0.6rem;font-size:0.75rem;">View Listing</a></div></div>` },
      { label: "Price", render: p => `<strong style="color:var(--brand);">${this.formatPrice(p.price, p.listingType)}</strong>` },
      { label: `Rate / ${unitInfo.label}`, render: p => {
        if (!p.area || p.area <= 0) return "N/A";
        const rate = Math.round(p.price / (p.area * unitInfo.factor));
        const isBest = String(p.id) === String(bestValueId);
        return `<strong style="color:${isBest ? '#10b981' : 'var(--text-main)'};">${this.formatPrice(rate, p.listingType === 'rent' ? 'rent' : 'sale')}</strong>`;
      }},
      { label: "Type", render: p => `<span class="badge ${p.listingType === 'rent' ? 'badge-rent' : 'badge-sale'}">${p.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span> - ${p.propertyType || 'Residential'}` },
      { label: "Location", render: p => `${p.city || ''}, ${p.state || ''}` },
      { label: "Bedrooms", render: p => p.bedrooms > 0 ? `${p.bedrooms} BHK` : "Plot / Studio" },
      { label: "Bathrooms", render: p => `${p.bathrooms || 0} Baths` },
      { label: "Super Area", render: p => `${this.formatArea(p.area)}` },
      { label: "Year Built", render: p => `${p.yearBuilt || 2024}` },
      { label: "Furnishing", render: p => p.furnishedStatus || p.furnishing || "Semi-Furnished" },
      { label: "Amenities", render: p => (p.amenities && p.amenities.length > 0) ? `<div style="display:flex;flex-wrap:wrap;gap:0.25rem;">${p.amenities.map(a => `<span class="badge" style="font-size:0.7rem;background:var(--bg-card);border:1px solid var(--border);">${a}</span>`).join('')}</div>` : "N/A" }
    ];

    modal.innerHTML = `
      <div class="modal-dialog modal-lg" style="max-width:960px;width:95%;">
        <div class="modal-header">
          <h3 class="modal-title">Property Comparison (${list.length} Selected)</h3>
          <button type="button" class="modal-close" onclick="App.closeCompareModal()">&times;</button>
        </div>
        <div class="modal-body" style="overflow-x:auto;">
          <table class="compare-table" style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="width:140px;background:var(--bg-muted);">Features</th>
                ${list.map(p => `<th>${p.title}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${rows.map(row => `
                <tr>
                  <td style="font-weight:600;background:var(--bg-muted);">${row.label}</td>
                  ${list.map(p => `<td>${row.render(p)}</td>`).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="modal-footer" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn btn-outline" onclick="App.clearCompare(); App.closeCompareModal();">Clear All</button>
            <button type="button" class="btn btn-outline" onclick="App.exportComparedCsv()">Export CSV</button>
          </div>
          <button type="button" class="btn btn-primary" onclick="App.closeCompareModal()">Close</button>
        </div>
      </div>
    `;

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  },

  /**
   * Exports properties currently in the comparison queue to CSV.
   */
  exportComparedCsv() {
    const list = StorageManager.getComparedProperties();
    if (!list || list.length === 0) return;

    const headers = ["Title", "Listing Type", "Property Type", "Price (INR)", "City", "Bedrooms", "Bathrooms", "Area (sq.ft)", "Year Built", "Furnishing", "Amenities"];
    const rows = list.map(p => [
      p.title,
      p.listingType === "rent" ? "Rent" : "Sale",
      p.propertyType,
      p.price,
      p.city,
      p.bedrooms || 0,
      p.bathrooms || 0,
      p.area || 0,
      p.yearBuilt || 2024,
      p.furnishedStatus || p.furnishing || "Semi-Furnished",
      (p.amenities || []).join(" | ")
    ]);

    const dateStamp = new Date().toISOString().split("T")[0];
    this.exportToCsv(`estatehub-comparison-${dateStamp}.csv`, headers, rows);
    this.showToast(`Exported ${list.length} compared properties to CSV!`, "success");
  },

  /**
   * Closes compare modal dialog.
   */
  closeCompareModal() {
    const modal = document.getElementById("compareModal");
    if (modal) {
      modal.classList.remove("active");
    }
    document.body.style.overflow = "";
  },
  removeFavoriteCard(event, id) {
    event.preventDefault();
    event.stopPropagation();
    StorageManager.removeFavorite(id);
    this.showToast("Property removed from wishlist.", "info");
    const card = document.querySelector(`.property-card[data-id="${id}"]`);
    if (card) {
      card.style.opacity = "0";
      card.style.transform = "scale(0.95)";
      setTimeout(() => {
        card.remove();
        if (typeof renderFavoritesGrid === "function") {
          renderFavoritesGrid();
        }
      }, 250);
    }
  },

  /**
   * Updates Favorites badge count in the navigation header.
   */
  updateNavBadges() {
    const favs = StorageManager.getFavorites();
    const badges = document.querySelectorAll(".nav-fav-badge");
    badges.forEach(badge => {
      badge.textContent = favs.length;
      badge.style.display = favs.length > 0 ? "inline-flex" : "none";
    });
  },

  /**
   * Sets up Navbar dynamic state (logged in user vs guest, active menu links).
   * Compatible with GitHub Pages repository subpaths.
   */
  setupNavbar() {
    const user = Auth.getUser();
    const authContainers = document.querySelectorAll(".nav-auth-container");

    authContainers.forEach(container => {
      if (user) {
        container.innerHTML = `
          <div class="user-profile-menu">
            <a href="./dashboard.html" class="user-pill" title="Go to Dashboard">
              <img src="${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}" alt="${user.fullName}" class="user-avatar-sm" />
              <span class="user-name-label">${user.fullName.split(" ")[0]}</span>
              <span class="user-role-badge">${user.role === 'agent' ? 'Agent' : 'Buyer'}</span>
            </a>
            <button class="btn btn-ghost btn-sm btn-logout" onclick="Auth.logout()" title="Logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div class="nav-guest-actions">
            <a href="./login.html" class="btn btn-ghost btn-sm">Log In</a>
            <a href="./register.html" class="btn btn-primary btn-sm">Register</a>
          </div>
        `;
      }
    });

    // Detect active page filename safely for localhost and GitHub Pages subpaths
    let currentPath = window.location.pathname.split("/").pop() || "index.html";
    if (!currentPath || currentPath.indexOf(".html") === -1) {
      currentPath = "index.html";
    }

    const navLinks = document.querySelectorAll(".nav-links a, .mobile-nav-links a");
    navLinks.forEach(link => {
      const rawHref = link.getAttribute("href") || "";
      const cleanHref = rawHref.replace(/^\.\//, "").split("?")[0];
      
      if (cleanHref === currentPath) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  },

  /**
   * Sets up Mobile Menu drawer toggle.
   */
  setupMobileMenu() {
    const hamburger = document.querySelector(".hamburger-btn");
    const mobileDrawer = document.querySelector(".mobile-drawer");
    const overlay = document.querySelector(".drawer-overlay");

    if (hamburger && mobileDrawer) {
      const toggleDrawer = () => {
        const isOpen = mobileDrawer.classList.toggle("open");
        hamburger.classList.toggle("active", isOpen);
        if (overlay) overlay.classList.toggle("active", isOpen);
        document.body.classList.toggle("no-scroll", isOpen);
      };

      hamburger.addEventListener("click", toggleDrawer);
      if (overlay) overlay.addEventListener("click", toggleDrawer);

      // Close on any mobile link click
      mobileDrawer.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => {
          mobileDrawer.classList.remove("open");
          hamburger.classList.remove("active");
          if (overlay) overlay.classList.remove("active");
          document.body.classList.remove("no-scroll");
        });
      });
    }
  },

  /**
   * Toast notification container setup.
   */
  setupToasts() {
    if (!document.getElementById("toast-container")) {
      const container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
  },

  /**
   * Displays an animated toast notification.
   * @param {string} message
   * @param {'success'|'error'|'info'|'warning'} type
   * @param {number} duration
   */
  showToast(message, type = "info", duration = 3500) {
    this.setupToasts();
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    let iconSvg = "";
    if (type === "success") {
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    } else if (type === "error") {
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    } else if (type === "warning") {
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    } else {
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-msg">${message}</div>
      <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Close notification">&times;</button>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.classList.add("toast-fade-out");
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  /**
   * Modal handling logic
   */
  setupModals() {
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const modal = btn.closest(".modal");
        if (modal) this.closeModal(modal.id);
      });
    });

    // Close on backdrop click
    document.querySelectorAll(".modal").forEach(modal => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          this.closeModal(modal.id);
        }
      });
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const activeModal = document.querySelector(".modal.active");
        if (activeModal) this.closeModal(activeModal.id);
      }
    });
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
      document.body.classList.add("no-scroll");
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
      document.body.classList.remove("no-scroll");
    }
  },

  /**
   * Renders recently viewed properties in a specified grid container.
   * @param {string} gridId
   * @param {string} sectionId
   * @param {string} [excludeId]
   */
  renderRecentlyViewedGrid(gridId, sectionId, excludeId = null) {
    const grid = document.getElementById(gridId);
    const section = document.getElementById(sectionId);
    if (!grid) return;

    let props = StorageManager.getRecentlyViewedProperties();
    if (excludeId) {
      props = props.filter(p => String(p.id) !== String(excludeId));
    }

    if (props.length === 0) {
      if (section) section.style.display = "none";
      return;
    }

    if (section) section.style.display = "block";
    grid.innerHTML = props.slice(0, 4).map(p => this.createPropertyCard(p)).join("");
  },

  /**
   * Clears recently viewed properties and shows toast.
   */
  clearRecentlyViewed() {
    StorageManager.clearRecentlyViewed();
    this.showToast("Browsing history cleared.", "info");
    const homeSection = document.getElementById("homeRecentlyViewedSection");
    if (homeSection) homeSection.style.display = "none";
    const detailSection = document.getElementById("recentlyViewedSection");
    if (detailSection) detailSection.style.display = "none";
  },

  /**
   * Client-side CSV Exporter.
   * Prepends UTF-8 BOM (\uFEFF) for seamless Microsoft Excel and Google Sheets compatibility.
   * @param {string} filename
   * @param {string[]} headers
   * @param {Array<Array<any>>} rows
   */
  exportToCsv(filename, headers, rows) {
    const escapeVal = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvContent = "\uFEFF" + [
      headers.map(escapeVal).join(","),
      ...rows.map(row => row.map(escapeVal).join(","))
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  /**
   * Client-side JSON Exporter.
   * @param {string} filename
   * @param {any} data
   */
  exportToJson(filename, data) {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename.endsWith(".json") ? filename : `${filename}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  /**
   * Floating EstateHub Property Concierge Chatbot Widget
   * Queries live localStorage listings and assists users across every page.
   */
  setupConciergeWidget() {
    if (document.getElementById("conciergeWidget")) return;

    const widget = document.createElement("div");
    widget.id = "conciergeWidget";
    widget.className = "concierge-widget";
    widget.innerHTML = `
      <div id="conciergePanel" class="concierge-panel" aria-hidden="true">
        <div class="concierge-header">
          <div class="concierge-header-info">
            <div class="concierge-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 2a4 4 0 0 1 4 4v2h1a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-1v2l-4-2H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3h1V6a4 4 0 0 1 4-4z"></path>
                <circle cx="9.5" cy="13" r="1"></circle>
                <circle cx="14.5" cy="13" r="1"></circle>
              </svg>
            </div>
            <div>
              <div class="concierge-title">EstateHub Advisor</div>
              <div class="concierge-status"><span class="concierge-dot"></span> Online &bull; Live Inventory Search</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 0.25rem;">
            <button type="button" id="conciergeClearBtn" class="concierge-icon-btn" title="Clear Chat History" aria-label="Clear Chat History">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
            <button type="button" id="conciergeCloseBtn" class="concierge-icon-btn" title="Minimize Chat" aria-label="Minimize Chat">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <div id="conciergeMessages" class="concierge-messages"></div>

        <div class="concierge-quick-chips" id="conciergeQuickChips">
          <button type="button" class="concierge-chip" data-query="Properties under 1 Cr">Under ₹1 Cr</button>
          <button type="button" class="concierge-chip" data-query="Mumbai">Mumbai Homes</button>
          <button type="button" class="concierge-chip" data-query="Rent">Rentals</button>
          <button type="button" class="concierge-chip" data-query="Villa">Villas</button>
          <button type="button" class="concierge-chip" data-query="EMI and home loan help">EMI Help</button>
        </div>

        <form id="conciergeForm" class="concierge-input-row">
          <input type="text" id="conciergeInput" class="concierge-input" placeholder="Ask e.g. '3 BHK in Bangalore' or 'under 2 Cr'..." autocomplete="off" />
          <button type="submit" class="concierge-send-btn" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </div>

      <button type="button" id="conciergeFab" class="concierge-fab" aria-label="Open EstateHub Property Advisor">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        <span class="concierge-fab-label">Ask Advisor</span>
      </button>
    `;

    document.body.appendChild(widget);

    const panel = document.getElementById("conciergePanel");
    const fab = document.getElementById("conciergeFab");
    const closeBtn = document.getElementById("conciergeCloseBtn");
    const clearBtn = document.getElementById("conciergeClearBtn");
    const form = document.getElementById("conciergeForm");
    const input = document.getElementById("conciergeInput");
    const messagesEl = document.getElementById("conciergeMessages");
    const quickChips = document.getElementById("conciergeQuickChips");

    const togglePanel = (forceOpen = null) => {
      const isOpen = forceOpen !== null ? forceOpen : !panel.classList.contains("open");
      panel.classList.toggle("open", isOpen);
      panel.setAttribute("aria-hidden", String(!isOpen));
      fab.classList.toggle("active", isOpen);
      if (isOpen && input) {
        setTimeout(() => input.focus(), 120);
      }
    };

    fab.addEventListener("click", () => togglePanel());
    closeBtn.addEventListener("click", () => togglePanel(false));

    const escapeHtml = (str) => String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    const loadHistory = () => {
      try {
        const raw = sessionStorage.getItem("estatehub_concierge_history");
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return [{
        sender: "bot",
        html: "Hi! I'm your <strong>EstateHub Property Advisor</strong>. Ask me for homes by city, BHK, rental options, budget (e.g. <em>'Under 1 Cr in Chennai'</em>), or listing guidance."
      }];
    };

    let history = loadHistory();

    const saveHistory = () => {
      try {
        sessionStorage.setItem("estatehub_concierge_history", JSON.stringify(history.slice(-20)));
      } catch (e) {}
    };

    const renderMessages = () => {
      messagesEl.innerHTML = history.map(m => `
        <div class="concierge-msg concierge-msg-${m.sender}">
          <div class="concierge-bubble">${m.html}</div>
        </div>
      `).join("");
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    const buildBotReply = (queryText) => {
      const q = queryText.toLowerCase();
      const allProps = StorageManager.getProperties();

      if (q.includes("emi") || q.includes("loan") || q.includes("mortgage")) {
        return `You can compute real-time monthly EMI, down payment (10%–50%), and government stamp duty right on any property page! <div style="margin-top:0.5rem;"><a href="./properties.html" class="concierge-inline-link">Browse Properties to Calculate &rarr;</a></div>`;
      }

      if (q.includes("sell") || q.includes("post") || q.includes("list my")) {
        return `Listing your property on EstateHub is completely free and takes under 2 minutes! <div style="margin-top:0.5rem;"><a href="./add-property.html" class="concierge-inline-link">Post Your Property Now &rarr;</a></div>`;
      }

      if (q.includes("visit") || q.includes("tour") || q.includes("contact") || q.includes("agent")) {
        return `You can schedule an in-person visit or live video tour directly from any property card, or reach our regional hubs anytime. <div style="margin-top:0.5rem;"><a href="./contact.html" class="concierge-inline-link">Contact Advisory Team &rarr;</a></div>`;
      }

      // Match against live property catalog
      let matches = [...allProps];
      if (q.includes("rent")) matches = matches.filter(p => p.listingType === "rent");
      if (q.includes("sale") || q.includes("buy")) matches = matches.filter(p => p.listingType === "sale");

      const cities = ["mumbai", "bangalore", "bengaluru", "hyderabad", "chennai", "pune", "delhi", "goa", "kolkata", "coimbatore"];
      const matchedCity = cities.find(c => q.includes(c));
      if (matchedCity) {
        const normalized = matchedCity === "bengaluru" ? "bangalore" : matchedCity;
        matches = matches.filter(p => p.city.toLowerCase().includes(normalized));
      }

      const types = ["apartment", "villa", "penthouse", "studio", "commercial", "plot"];
      const matchedType = types.find(t => q.includes(t));
      if (matchedType) {
        matches = matches.filter(p => p.propertyType.toLowerCase().includes(matchedType));
      }

      const bhkMatch = q.match(/(\d)\s*bhk/);
      if (bhkMatch) {
        const bhk = Number(bhkMatch[1]);
        matches = matches.filter(p => Number(p.bedrooms) >= bhk);
      }

      if (q.includes("under 1 cr") || q.includes("under ₹1 cr") || q.includes("1 crore") || q.includes("budget")) {
        matches = matches.filter(p => p.listingType === "sale" && p.price <= 10000000);
      } else if (q.includes("under 2 cr") || q.includes("2 crore")) {
        matches = matches.filter(p => p.listingType === "sale" && p.price <= 20000000);
      } else if (q.includes("luxury") || q.includes("premium")) {
        matches = matches.filter(p => p.price >= 25000000 || p.featured);
      }

      if (matches.length === allProps.length) {
        matches = allProps.filter(p =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.propertyType.toLowerCase().includes(q)
        );
      }

      if (matches.length > 0) {
        const top = matches.slice(0, 3);
        const cardsHtml = top.map(p => {
          const thumb = (p.images && p.images[0]) || this.getFallbackImage();
          return `
            <a href="./property-details.html?id=${p.id}" class="concierge-prop-card">
              <img src="${thumb}" alt="${escapeHtml(p.title)}" />
              <div class="concierge-prop-meta">
                <div class="concierge-prop-title">${escapeHtml(p.title)}</div>
                <div class="concierge-prop-sub">${escapeHtml(p.city)} &bull; <strong>${this.formatPrice(p.price, p.listingType)}</strong></div>
              </div>
            </a>
          `;
        }).join("");

        return `Found <strong>${matches.length} matching ${matches.length === 1 ? "property" : "properties"}</strong> for you:${cardsHtml}<div style="margin-top:0.45rem;"><a href="./properties.html" class="concierge-inline-link">Explore Full Catalog &rarr;</a></div>`;
      }

      return `I couldn't find an exact match for "<em>${escapeHtml(queryText)}</em>". Try searching by city (<strong>Mumbai</strong>, <strong>Bangalore</strong>, <strong>Goa</strong>) or use our <a href="./properties.html" class="concierge-inline-link">multi-facet directory filter</a>.`;
    };

    const submitUserMessage = (text) => {
      const trimmed = (text || "").trim();
      if (!trimmed) return;

      history.push({ sender: "user", html: escapeHtml(trimmed) });
      saveHistory();
      renderMessages();

      const typingNode = document.createElement("div");
      typingNode.className = "concierge-msg concierge-msg-bot concierge-typing-row";
      typingNode.innerHTML = `<div class="concierge-bubble"><span class="concierge-typing"><span></span><span></span><span></span></span></div>`;
      messagesEl.appendChild(typingNode);
      messagesEl.scrollTop = messagesEl.scrollHeight;

      setTimeout(() => {
        if (typingNode.parentNode) typingNode.parentNode.removeChild(typingNode);
        const replyHtml = buildBotReply(trimmed);
        history.push({ sender: "bot", html: replyHtml });
        saveHistory();
        renderMessages();
      }, 360);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitUserMessage(input.value);
      input.value = "";
    });

    quickChips.querySelectorAll(".concierge-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        submitUserMessage(chip.dataset.query || chip.textContent);
      });
    });

    clearBtn.addEventListener("click", () => {
      sessionStorage.removeItem("estatehub_concierge_history");
      history = loadHistory();
      renderMessages();
    });

    renderMessages();
  },

  /**
   * Global Quick Search Command Palette (Ctrl+K / Cmd+K / '/')
   * Allows instant navigation across live properties, cities, and portal views.
   */
  setupCommandPalette() {
    if (document.getElementById("commandPaletteOverlay")) return;

    // Add trigger button in navbar actions
    const navActions = document.querySelector(".nav-actions");
    if (navActions && !document.getElementById("cmdPaletteTriggerBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "cmdPaletteTriggerBtn";
      btn.className = "cmd-trigger-btn";
      btn.setAttribute("title", "Quick Search (Ctrl+K)");
      btn.setAttribute("aria-label", "Quick Search");
      btn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <span class="cmd-trigger-text">Search</span>
        <kbd class="cmd-kbd">Ctrl K</kbd>
      `;
      const currSel = document.getElementById("currencySelector");
      if (currSel) {
        navActions.insertBefore(btn, currSel);
      } else {
        navActions.prepend(btn);
      }
      btn.addEventListener("click", () => openPalette());
    }

    const overlay = document.createElement("div");
    overlay.id = "commandPaletteOverlay";
    overlay.className = "cmd-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="cmd-dialog" role="dialog" aria-label="Quick Search Palette">
        <div class="cmd-search-bar">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="color: var(--brand); flex-shrink: 0;">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="cmdSearchInput" class="cmd-input" placeholder="Jump to property, city (e.g. Worli, Villa, Goa), or dashboard..." autocomplete="off" />
          <kbd class="cmd-esc-kbd">ESC</kbd>
        </div>
        <div id="cmdResultsList" class="cmd-results-list"></div>
        <div class="cmd-footer-hints">
          <span><kbd>&uarr;&darr;</kbd> Navigate</span>
          <span><kbd>Enter</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const input = document.getElementById("cmdSearchInput");
    const listEl = document.getElementById("cmdResultsList");
    let activeIdx = 0;
    let currentItems = [];

    const escapeHtml = (str) => String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    const quickNavItems = [
      { title: "Browse All Properties", subtitle: "Directory & multi-facet filters", badge: "Page", url: "./properties.html" },
      { title: "Agent & Seller Dashboard", subtitle: "Listings, analytics, tours & alerts", badge: "Page", url: "./dashboard.html" },
      { title: "Saved Wishlist & Buyer Notes", subtitle: "Compare saved properties & tags", badge: "Page", url: "./favorites.html" },
      { title: "Post a Free Listing", subtitle: "Sell or rent your property", badge: "Action", url: "./add-property.html" },
      { title: "Contact Advisory Support", subtitle: "Regional hubs & interactive FAQs", badge: "Page", url: "./contact.html" }
    ];

    const cityShortcuts = ["Mumbai", "Bangalore", "Hyderabad", "Chennai", "Pune", "Goa"].map(c => ({
      title: `Properties in ${c}`,
      subtitle: `Explore verified homes & rentals in ${c}`,
      badge: "City",
      url: `./properties.html?city=${encodeURIComponent(c)}`
    }));

    const renderResults = (queryText = "") => {
      const q = queryText.trim().toLowerCase();
      const props = StorageManager.getProperties();

      const matchedProps = props
        .filter(p => !q ||
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          (p.address || "").toLowerCase().includes(q) ||
          (p.propertyType || "").toLowerCase().includes(q)
        )
        .slice(0, q ? 6 : 4)
        .map(p => ({
          title: p.title,
          subtitle: `${p.city} • ${p.propertyType} • ${this.formatPrice(p.price, p.listingType)}`,
          badge: p.listingType === "rent" ? "Rent" : "Sale",
          thumb: (p.images && p.images[0]) || this.getFallbackImage(),
          url: `./property-details.html?id=${p.id}`
        }));

      const matchedCities = cityShortcuts.filter(c => !q || c.title.toLowerCase().includes(q)).slice(0, q ? 3 : 2);
      const matchedNav = quickNavItems.filter(n => !q || n.title.toLowerCase().includes(q) || n.subtitle.toLowerCase().includes(q)).slice(0, q ? 4 : 3);

      currentItems = [...matchedProps, ...matchedCities, ...matchedNav];
      activeIdx = 0;

      if (currentItems.length === 0) {
        listEl.innerHTML = `<div class="cmd-empty">No matching properties or shortcuts found for "<strong>${escapeHtml(queryText)}</strong>".</div>`;
        return;
      }

      listEl.innerHTML = currentItems.map((item, idx) => `
        <a href="${item.url}" class="cmd-result-item ${idx === 0 ? "is-active" : ""}" data-cmd-idx="${idx}">
          ${item.thumb
            ? `<img src="${item.thumb}" alt="" class="cmd-item-thumb" />`
            : `<div class="cmd-item-icon">${item.badge === "City" ? "📍" : "⚡"}</div>`
          }
          <div class="cmd-item-text">
            <div class="cmd-item-title">${escapeHtml(item.title)}</div>
            <div class="cmd-item-sub">${escapeHtml(item.subtitle)}</div>
          </div>
          <span class="cmd-item-badge">${escapeHtml(item.badge)}</span>
        </a>
      `).join("");

      listEl.querySelectorAll(".cmd-result-item").forEach(el => {
        el.addEventListener("mouseenter", () => {
          activeIdx = Number(el.dataset.cmdIdx);
          updateActiveHighlight();
        });
      });
    };

    const updateActiveHighlight = () => {
      listEl.querySelectorAll(".cmd-result-item").forEach((el, idx) => {
        const active = idx === activeIdx;
        el.classList.toggle("is-active", active);
        if (active) el.scrollIntoView({ block: "nearest" });
      });
    };

    const openPalette = () => {
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      input.value = "";
      renderResults("");
      setTimeout(() => input.focus(), 40);
    };

    const closePalette = () => {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
    };

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closePalette();
    });

    input.addEventListener("input", (e) => renderResults(e.target.value));

    input.addEventListener("keydown", (e) => {
      if (currentItems.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % currentItems.length;
        updateActiveHighlight();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + currentItems.length) % currentItems.length;
        updateActiveHighlight();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = currentItems[activeIdx];
        if (chosen && chosen.url) window.location.href = chosen.url;
      }
    });

    document.addEventListener("keydown", (e) => {
      const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
      const isTyping = tag === "input" || tag === "textarea" || tag === "select";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (overlay.classList.contains("open")) closePalette();
        else openPalette();
      } else if (e.key === "/" && !isTyping && !overlay.classList.contains("open")) {
        e.preventDefault();
        openPalette();
      } else if (e.key === "Escape" && overlay.classList.contains("open")) {
        closePalette();
      }
    });
  },

  /**
   * Floating Scroll-to-Top button with live scroll progress indicator.
   */
  setupBackToTop() {
    if (document.getElementById("backToTopBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "backToTopBtn";
    btn.className = "back-to-top-btn";
    btn.setAttribute("aria-label", "Scroll back to top");
    btn.setAttribute("title", "Back to Top");
    btn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
    `;

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.body.appendChild(btn);

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      btn.classList.toggle("visible", y > 350);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
};

// Initialize shared app scripts when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
