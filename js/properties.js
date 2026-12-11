/**
 * EstateHub - Properties Listing & Filter Engine
 * Handles multi-facet filtering, real-time search, sorting, URL query param synchronization, and results rendering.
 */

const PropertiesController = {
  allProperties: [],
  filteredProperties: [],
  filters: {
    query: "",
    listingType: "all",
    propertyType: "all",
    city: "all",
    minPrice: null,
    maxPrice: null,
    bedrooms: "all",
    bathrooms: "all",
    minArea: null,
    maxArea: null,
    amenities: []
  },
  sortBy: "featured",
  viewMode: "grid",

  init() {
    this.allProperties = StorageManager.getProperties();
    this.parseUrlParams();
    this.initViewMode();
    this.bindEvents();
    this.syncFormControls();
    this.recalculateAffordability();
    this.applyFilters();
  },

  /**
   * Initializes view mode (Grid or List) from localStorage.
   */
  initViewMode() {
    const saved = localStorage.getItem("estatehub_view_mode") || "grid";
    this.setViewMode(saved, false);
  },

  /**
   * Sets grid or list view mode and updates UI controls.
   */
  setViewMode(mode, triggerRender = true) {
    this.viewMode = mode === "list" ? "list" : "grid";
    try {
      localStorage.setItem("estatehub_view_mode", this.viewMode);
    } catch (e) {}

    const gridBtn = document.getElementById("viewGridBtn");
    const listBtn = document.getElementById("viewListBtn");
    if (gridBtn && listBtn) {
      if (this.viewMode === "list") {
        listBtn.classList.add("active");
        gridBtn.classList.remove("active");
      } else {
        gridBtn.classList.add("active");
        listBtn.classList.remove("active");
      }
    }

    const grid = document.getElementById("propertiesGrid");
    if (grid) {
      if (this.viewMode === "list") {
        grid.classList.add("list-view");
      } else {
        grid.classList.remove("list-view");
      }
    }

    if (triggerRender) {
      this.render();
    }
  },

  /**
   * Handles 1-click Quick Filter presets.
   */
  applyQuickFilter(filterKey) {
    document.querySelectorAll(".quick-chip").forEach(chip => {
      if (chip.dataset.filter === filterKey) {
        chip.classList.add("active");
      } else {
        chip.classList.remove("active");
      }
    });

    switch (filterKey) {
      case "under1cr":
        this.filters.maxPrice = 10000000;
        break;
      case "rent":
        this.filters.listingType = "rent";
        break;
      case "apartments":
        this.filters.propertyType = "apartment";
        break;
      case "villas":
        this.filters.propertyType = "villa";
        break;
      case "3bhk":
        this.filters.bedrooms = "3";
        break;
      case "all":
      default:
        this.filters.listingType = "all";
        this.filters.propertyType = "all";
        this.filters.maxPrice = null;
        this.filters.bedrooms = "all";
        break;
    }

    this.syncFormControls();
    this.applyFilters();
  },

  /**
   * Reads URL query parameters on initial page load (e.g. from Hero Search).
   */
  parseUrlParams() {
    const params = new URLSearchParams(window.location.search);

    if (params.has("query")) this.filters.query = params.get("query");
    if (params.has("type")) this.filters.listingType = params.get("type");
    if (params.has("propertyType")) this.filters.propertyType = params.get("propertyType");
    if (params.has("city")) this.filters.city = params.get("city");
    if (params.has("minPrice")) this.filters.minPrice = Number(params.get("minPrice")) || null;
    if (params.has("maxPrice")) this.filters.maxPrice = Number(params.get("maxPrice")) || null;
    if (params.has("bedrooms")) this.filters.bedrooms = params.get("bedrooms");
    if (params.has("sort")) this.sortBy = params.get("sort");
  },

  /**
   * Binds UI filter and search inputs.
   */
  bindEvents() {
    // Search keyword input
    const searchInput = document.getElementById("filterSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.filters.query = e.target.value.trim();
        this.applyFilters();
      });
    }

    // Listing Type Radio/Buttons
    document.querySelectorAll("input[name='listingTypeFilter']").forEach(radio => {
      radio.addEventListener("change", (e) => {
        this.filters.listingType = e.target.value;
        this.applyFilters();
      });
    });

    // City dropdown
    const citySelect = document.getElementById("filterCity");
    if (citySelect) {
      citySelect.addEventListener("change", (e) => {
        this.filters.city = e.target.value;
        this.applyFilters();
      });
    }

    // Property Type dropdown
    const propTypeSelect = document.getElementById("filterPropType");
    if (propTypeSelect) {
      propTypeSelect.addEventListener("change", (e) => {
        this.filters.propertyType = e.target.value;
        this.applyFilters();
      });
    }

    // Price inputs
    const minPriceInput = document.getElementById("filterMinPrice");
    const maxPriceInput = document.getElementById("filterMaxPrice");
    if (minPriceInput) {
      minPriceInput.addEventListener("input", (e) => {
        this.filters.minPrice = e.target.value ? Number(e.target.value) : null;
        this.applyFilters();
      });
    }
    if (maxPriceInput) {
      maxPriceInput.addEventListener("input", (e) => {
        this.filters.maxPrice = e.target.value ? Number(e.target.value) : null;
        this.applyFilters();
      });
    }

    // Bedrooms pills
    document.querySelectorAll(".bedroom-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".bedroom-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.filters.bedrooms = btn.dataset.value;
        this.applyFilters();
      });
    });

    // Area inputs
    const minAreaInput = document.getElementById("filterMinArea");
    const maxAreaInput = document.getElementById("filterMaxArea");
    if (minAreaInput) {
      minAreaInput.addEventListener("input", (e) => {
        this.filters.minArea = e.target.value ? Number(e.target.value) : null;
        this.applyFilters();
      });
    }
    if (maxAreaInput) {
      maxAreaInput.addEventListener("input", (e) => {
        this.filters.maxArea = e.target.value ? Number(e.target.value) : null;
        this.applyFilters();
      });
    }

    // Amenities Checkboxes
    document.querySelectorAll(".amenity-filter-cb").forEach(cb => {
      cb.addEventListener("change", () => {
        const checked = Array.from(document.querySelectorAll(".amenity-filter-cb:checked")).map(c => c.value);
        this.filters.amenities = checked;
        this.applyFilters();
      });
    });

    // Sorting Dropdown
    const sortSelect = document.getElementById("filterSortBy");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this.sortBy = e.target.value;
        this.applyFilters();
      });
    }

    // Reset Filters Button
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.resetFilters();
      });
    }

    window.addEventListener("currencyChanged", () => {
      this.recalculateAffordability();
    });
  },

  /**
   * Synchronizes HTML form inputs with current filter state.
   */
  syncFormControls() {
    const searchInput = document.getElementById("filterSearch");
    if (searchInput && this.filters.query) searchInput.value = this.filters.query;

    const citySelect = document.getElementById("filterCity");
    if (citySelect && this.filters.city !== "all") citySelect.value = this.filters.city;

    const propTypeSelect = document.getElementById("filterPropType");
    if (propTypeSelect && this.filters.propertyType !== "all") propTypeSelect.value = this.filters.propertyType;

    const minPriceInput = document.getElementById("filterMinPrice");
    if (minPriceInput && this.filters.minPrice) minPriceInput.value = this.filters.minPrice;

    const maxPriceInput = document.getElementById("filterMaxPrice");
    if (maxPriceInput && this.filters.maxPrice) maxPriceInput.value = this.filters.maxPrice;

    const sortSelect = document.getElementById("filterSortBy");
    if (sortSelect && this.sortBy) sortSelect.value = this.sortBy;

    // Listing type radio
    const radio = document.querySelector(`input[name='listingTypeFilter'][value='${this.filters.listingType}']`);
    if (radio) radio.checked = true;

    // Bedrooms pills
    if (this.filters.bedrooms !== "all") {
      document.querySelectorAll(".bedroom-btn").forEach(b => {
        if (b.dataset.value === String(this.filters.bedrooms)) {
          b.classList.add("active");
        } else {
          b.classList.remove("active");
        }
      });
    }
  },

  /**
   * Applies all filters and sorting algorithms.
   */
  applyFilters() {
    this.allProperties = StorageManager.getProperties();

    this.filteredProperties = this.allProperties.filter(prop => {
      // 1. Keyword search (Title, Description, City, Address, Property Type)
      if (this.filters.query) {
        const q = this.filters.query.toLowerCase();
        const matchesTitle = prop.title.toLowerCase().includes(q);
        const matchesDesc = (prop.description || "").toLowerCase().includes(q);
        const matchesCity = prop.city.toLowerCase().includes(q);
        const matchesAddress = (prop.address || "").toLowerCase().includes(q);
        const matchesType = (prop.propertyType || "").toLowerCase().includes(q);

        if (!matchesTitle && !matchesDesc && !matchesCity && !matchesAddress && !matchesType) {
          return false;
        }
      }

      // 2. Listing Type (sale / rent)
      if (this.filters.listingType !== "all" && prop.listingType !== this.filters.listingType) {
        return false;
      }

      // 3. Property Type
      if (this.filters.propertyType !== "all" && prop.propertyType.toLowerCase() !== this.filters.propertyType.toLowerCase()) {
        return false;
      }

      // 4. City
      if (this.filters.city !== "all" && prop.city.toLowerCase() !== this.filters.city.toLowerCase()) {
        return false;
      }

      // 5. Price Min / Max
      if (this.filters.minPrice !== null && prop.price < this.filters.minPrice) {
        return false;
      }
      if (this.filters.maxPrice !== null && prop.price > this.filters.maxPrice) {
        return false;
      }

      // 6. Bedrooms
      if (this.filters.bedrooms !== "all") {
        if (this.filters.bedrooms === "4+") {
          if (prop.bedrooms < 4) return false;
        } else {
          if (Number(prop.bedrooms) !== Number(this.filters.bedrooms)) return false;
        }
      }

      // 7. Area Min / Max
      if (this.filters.minArea !== null && prop.area < this.filters.minArea) {
        return false;
      }
      if (this.filters.maxArea !== null && prop.area > this.filters.maxArea) {
        return false;
      }

      // 8. Amenities (must include all selected)
      if (this.filters.amenities.length > 0) {
        const propAmenities = (prop.amenities || []).map(a => a.toLowerCase());
        const hasAll = this.filters.amenities.every(amenity => propAmenities.includes(amenity.toLowerCase()));
        if (!hasAll) return false;
      }

      return true;
    });

    // Apply Sorting
    this.sortProperties();

    // Render output
    this.render();
    this.renderActiveFilterChips();
  },

  /**
   * Sorts filtered properties array.
   */
  sortProperties() {
    switch (this.sortBy) {
      case "price_asc":
        this.filteredProperties.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        this.filteredProperties.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        this.filteredProperties.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case "area_desc":
        this.filteredProperties.sort((a, b) => b.area - a.area);
        break;
      case "featured":
      default:
        this.filteredProperties.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
    }
  },

  /**
   * Renders the property grid or empty state.
   */
  render() {
    const grid = document.getElementById("propertiesGrid");
    const countEl = document.getElementById("resultsCount");

    if (countEl) {
      countEl.innerHTML = `Showing <span>${this.filteredProperties.length}</span> of ${this.allProperties.length} properties`;
    }

    if (!grid) return;

    if (this.viewMode === "list") {
      grid.classList.add("list-view");
    } else {
      grid.classList.remove("list-view");
    }

    if (this.filteredProperties.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <h3 class="empty-title">No matching properties found</h3>
          <p class="empty-desc">We couldn't find any listings matching your current filter criteria. Try adjusting your search query, price range, or city.</p>
          <button class="btn btn-primary" onclick="PropertiesController.resetFilters()">
            Reset All Filters
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = this.filteredProperties
      .map(prop => App.createPropertyCard(prop))
      .join("");
  },

  /**
   * Renders active filter chip tags with 1-click remove.
   */
  renderActiveFilterChips() {
    const chipsContainer = document.getElementById("activeFiltersBar");
    if (!chipsContainer) return;

    const chips = [];

    if (this.filters.query) {
      chips.push({ label: `Search: "${this.filters.query}"`, key: "query" });
    }
    if (this.filters.listingType !== "all") {
      chips.push({ label: `Type: ${this.filters.listingType === 'rent' ? 'For Rent' : 'For Sale'}`, key: "listingType" });
    }
    if (this.filters.propertyType !== "all") {
      chips.push({ label: `Category: ${this.filters.propertyType}`, key: "propertyType" });
    }
    if (this.filters.city !== "all") {
      chips.push({ label: `City: ${this.filters.city}`, key: "city" });
    }
    if (this.filters.bedrooms !== "all") {
      chips.push({ label: `Beds: ${this.filters.bedrooms}`, key: "bedrooms" });
    }
    if (this.filters.minPrice !== null || this.filters.maxPrice !== null) {
      chips.push({ label: `Price Filtered`, key: "price" });
    }
    if (this.filters.amenities.length > 0) {
      this.filters.amenities.forEach(amenity => {
        chips.push({ label: amenity, key: `amenity_${amenity}`, val: amenity });
      });
    }

    if (chips.length === 0) {
      chipsContainer.innerHTML = "";
      chipsContainer.style.display = "none";
      return;
    }

    chipsContainer.style.display = "flex";
    chipsContainer.innerHTML = `
      <span style="font-size: 0.8125rem; font-weight: 700; color: var(--text-muted);">Active Filters:</span>
      ${chips.map(chip => `
        <span class="filter-tag-chip">
          ${chip.label}
          <button type="button" onclick="PropertiesController.removeFilter('${chip.key}', '${chip.val || ""}')" aria-label="Remove filter">&times;</button>
        </span>
      `).join("")}
      <button type="button" class="btn-reset-filter" onclick="PropertiesController.resetFilters()">Clear All</button>
    `;
  },

  /**
   * Removes a single active filter.
   */
  removeFilter(key, val) {
    if (key === "query") {
      this.filters.query = "";
      const el = document.getElementById("filterSearch");
      if (el) el.value = "";
    } else if (key === "listingType") {
      this.filters.listingType = "all";
      const radio = document.querySelector("input[name='listingTypeFilter'][value='all']");
      if (radio) radio.checked = true;
    } else if (key === "propertyType") {
      this.filters.propertyType = "all";
      const el = document.getElementById("filterPropType");
      if (el) el.value = "all";
    } else if (key === "city") {
      this.filters.city = "all";
      const el = document.getElementById("filterCity");
      if (el) el.value = "all";
    } else if (key === "bedrooms") {
      this.filters.bedrooms = "all";
      document.querySelectorAll(".bedroom-btn").forEach(b => {
        if (b.dataset.value === "all") b.classList.add("active");
        else b.classList.remove("active");
      });
    } else if (key === "price") {
      this.filters.minPrice = null;
      this.filters.maxPrice = null;
      const minEl = document.getElementById("filterMinPrice");
      const maxEl = document.getElementById("filterMaxPrice");
      if (minEl) minEl.value = "";
      if (maxEl) maxEl.value = "";
    } else if (key.startsWith("amenity_")) {
      this.filters.amenities = this.filters.amenities.filter(a => a !== val);
      const cb = document.querySelector(`.amenity-filter-cb[value="${val}"]`);
      if (cb) cb.checked = false;
    }

    this.applyFilters();
  },

  /**
   * Resets all filters to initial state.
   */
  resetFilters() {
    this.filters = {
      query: "",
      listingType: "all",
      propertyType: "all",
      city: "all",
      minPrice: null,
      maxPrice: null,
      bedrooms: "all",
      bathrooms: "all",
      minArea: null,
      maxArea: null,
      amenities: []
    };
    this.sortBy = "featured";

    // Reset Form Elements
    const search = document.getElementById("filterSearch");
    if (search) search.value = "";
    const city = document.getElementById("filterCity");
    if (city) city.value = "all";
    const propType = document.getElementById("filterPropType");
    if (propType) propType.value = "all";
    const minPrice = document.getElementById("filterMinPrice");
    if (minPrice) minPrice.value = "";
    const maxPrice = document.getElementById("filterMaxPrice");
    if (maxPrice) maxPrice.value = "";
    const minArea = document.getElementById("filterMinArea");
    if (minArea) minArea.value = "";
    const maxArea = document.getElementById("filterMaxArea");
    if (maxArea) maxArea.value = "";
    const sort = document.getElementById("filterSortBy");
    if (sort) sort.value = "featured";

    const allRadio = document.querySelector("input[name='listingTypeFilter'][value='all']");
    if (allRadio) allRadio.checked = true;

    document.querySelectorAll(".bedroom-btn").forEach(b => {
      if (b.dataset.value === "all") b.classList.add("active");
      else b.classList.remove("active");
    });

    document.querySelectorAll(".amenity-filter-cb").forEach(cb => {
      cb.checked = false;
    });

    // Reset Quick Filter chips
    document.querySelectorAll(".quick-chip").forEach(chip => {
      if (chip.dataset.filter === "all") chip.classList.add("active");
      else chip.classList.remove("active");
    });

    // Clear URL parameters smoothly without reload
    window.history.replaceState({}, document.title, window.location.pathname);

    this.applyFilters();
    App.showToast("Filters reset to default.", "info");
  },

  /**
   * Opens the Save Search Alert modal and generates summary.
   */
  openSaveSearchModal() {
    const f = this.filters;
    const summaryEl = document.getElementById("saveSearchFilterSummary");
    const titleInput = document.getElementById("saveSearchTitleInput");

    // Build active filter tags & auto-name
    const tags = [];
    const nameParts = [];

    if (f.query && f.query.trim()) {
      tags.push(`Keyword: "${f.query.trim()}"`);
      nameParts.push(`"${f.query.trim()}"`);
    }
    if (f.city && f.city !== "all") {
      tags.push(`City: ${f.city}`);
      nameParts.push(f.city);
    }
    if (f.propertyType && f.propertyType !== "all") {
      const typeLabel = f.propertyType.charAt(0).toUpperCase() + f.propertyType.slice(1);
      tags.push(`Type: ${typeLabel}`);
      nameParts.push(typeLabel);
    }
    if (f.listingType && f.listingType !== "all") {
      tags.push(`For: ${f.listingType === "rent" ? "Rent" : "Sale"}`);
      nameParts.push(f.listingType === "rent" ? "Rentals" : "Buy");
    }
    if (f.bedrooms && f.bedrooms !== "all") {
      tags.push(`BHK: ${f.bedrooms} BHK`);
      nameParts.push(`${f.bedrooms} BHK`);
    }
    if (f.maxPrice) {
      tags.push(`Max Price: ${App.formatPrice(f.maxPrice)}`);
    }

    if (tags.length === 0) {
      tags.push("All Properties (Broad Search)");
      nameParts.push("All Properties Explorer");
    }

    if (summaryEl) {
      summaryEl.innerHTML = tags.map(t => `<span class="badge" style="background:var(--bg-surface);border:1px solid var(--border);color:var(--text-main);font-size:0.75rem;padding:0.3rem 0.6rem;">${t}</span>`).join("");
    }

    if (titleInput) {
      titleInput.value = nameParts.join(" • ") || "My Property Search";
    }

    App.openModal("saveSearchModal");
  },

  /**
   * Handles Save Search form submission.
   */
  handleSaveSearchSubmit(e) {
    e.preventDefault();
    const titleInput = document.getElementById("saveSearchTitleInput");
    const freqSelect = document.getElementById("saveSearchFrequency");

    const f = this.filters;
    const queryParams = new URLSearchParams();
    if (f.query) queryParams.set("query", f.query);
    if (f.city && f.city !== "all") queryParams.set("city", f.city);
    if (f.propertyType && f.propertyType !== "all") queryParams.set("propertyType", f.propertyType);
    if (f.listingType && f.listingType !== "all") queryParams.set("type", f.listingType);
    if (f.bedrooms && f.bedrooms !== "all") queryParams.set("bedrooms", f.bedrooms);
    if (f.minPrice) queryParams.set("minPrice", f.minPrice);
    if (f.maxPrice) queryParams.set("maxPrice", f.maxPrice);

    const searchData = {
      title: titleInput ? titleInput.value.trim() : "Custom Search Alert",
      filters: { ...this.filters },
      queryString: queryParams.toString() ? `?${queryParams.toString()}` : "",
      frequency: freqSelect ? freqSelect.value : "instant"
    };

    StorageManager.addSavedSearch(searchData);
    App.closeModal("saveSearchModal");
    App.showToast("Search alert saved! Manage it anytime in your Dashboard.", "success", 4000);
  },

  /**
   * Exports currently filtered search results to CSV spreadsheet.
   */
  exportResultsCsv() {
    const list = this.filteredProperties;
    if (!list || list.length === 0) {
      App.showToast("No search results to export.", "warning");
      return;
    }

    const timestamp = new Date().toISOString().split("T")[0];
    const headers = [
      "ID",
      "Title",
      "Listing Type",
      "Property Type",
      "Price (INR)",
      "City",
      "State",
      "Bedrooms",
      "Bathrooms",
      "Area (sqft)",
      "Furnishing"
    ];

    const rows = list.map(p => [
      p.id,
      p.title,
      p.listingType === "rent" ? "Rent" : "Sale",
      p.propertyType,
      p.price,
      p.city,
      p.state,
      p.bedrooms || 0,
      p.bathrooms || 0,
      p.area || 0,
      p.furnishedStatus || "Semi-Furnished"
    ]);

    App.exportToCsv(`estatehub-search-results-${timestamp}.csv`, headers, rows);
    App.showToast(`Exported ${list.length} search results to CSV!`, "success");
  },

  computedAffordableBudget: 0,

  /**
   * Toggles the Home Loan Eligibility & Affordability Budget Finder drawer.
   */
  toggleBudgetDrawer() {
    const drawer = document.getElementById("budgetEstimatorDrawer");
    const btn = document.getElementById("toggleBudgetDrawerBtn");
    if (!drawer) return;

    const isHidden = drawer.style.display === "none" || !drawer.style.display;
    drawer.style.display = isHidden ? "block" : "none";
    if (btn) btn.classList.toggle("active", isHidden);
    if (isHidden) {
      this.recalculateAffordability();
    }
  },

  /**
   * Computes eligible home loan and safe property budget based on income & obligations.
   */
  recalculateAffordability() {
    const incomeEl = document.getElementById("eligIncomeInput");
    const obligEl = document.getElementById("eligObligationsInput");
    const tenureEl = document.getElementById("eligTenureSelect");
    if (!incomeEl || !obligEl || !tenureEl) return;

    const income = Math.max(0, Number(incomeEl.value) || 0);
    const obligations = Math.max(0, Number(obligEl.value) || 0);
    const years = Number(tenureEl.value) || 20;

    // 50% FOIR ceiling minus existing monthly commitments
    const safeEmi = Math.max(0, Math.round(income * 0.50 - obligations));
    const monthlyRate = 0.085 / 12;
    const months = years * 12;

    const loanPrincipal = safeEmi > 0
      ? Math.round(safeEmi * ((1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate))
      : 0;

    // Assume 20% down payment (80% LTV)
    const maxBudget = loanPrincipal > 0
      ? Math.round((loanPrincipal / 0.80) / 100000) * 100000
      : 0;

    this.computedAffordableBudget = maxBudget;

    const emiOut = document.getElementById("eligSafeEmiVal");
    const loanOut = document.getElementById("eligLoanVal");
    const budgetOut = document.getElementById("eligMaxBudgetVal");

    if (emiOut) emiOut.textContent = App.formatPrice(safeEmi, "sale");
    if (loanOut) loanOut.textContent = App.formatPrice(loanPrincipal, "sale");
    if (budgetOut) budgetOut.textContent = App.formatPrice(maxBudget, "sale");
  },

  /**
   * Applies calculated max budget to the active search filters.
   */
  applyAffordabilityFilter() {
    this.recalculateAffordability();
    if (!this.computedAffordableBudget || this.computedAffordableBudget <= 0) {
      App.showToast("Increase monthly income or reduce obligations to calculate a valid budget.", "warning");
      return;
    }

    this.filters.listingType = "sale";
    this.filters.minPrice = null;
    this.filters.maxPrice = this.computedAffordableBudget;

    const minInput = document.getElementById("filterMinPrice");
    if (minInput) minInput.value = "";

    this.syncFormControls();
    this.applyFilters();
    App.showToast(`Showing sale properties under ${App.formatPrice(this.computedAffordableBudget, "sale")}!`, "success");
  }
};

// Initialize if properties grid exists on current page
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("propertiesGrid")) {
    PropertiesController.init();
  }
});
