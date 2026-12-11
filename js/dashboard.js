/**
 * EstateHub - Dashboard Controller
 * Handles seller/agent statistics, listings management (View, Edit, Delete), and Inquiries inbox.
 * Optimized for GitHub Pages & Localhost deployments.
 */

const DashboardController = {
  activeTab: "properties",
  propertiesToDeleteId: null,

  init() {
    // Check if user is logged in; if not, automatically log in as Demo Agent for smooth portfolio evaluation
    if (!Auth.isLoggedIn()) {
      Auth.loginAsDemo("agent");
    }

    this.renderUserProfile();
    this.renderMetrics();
    this.renderPropertiesTable();
    this.renderInquiriesTable();
    this.renderToursTable();
    this.renderSavedSearchesTable();
    this.renderPriceAlertsTable();
    this.renderPortfolioAnalytics();
    this.bindEvents();

    window.addEventListener("toursUpdated", () => {
      this.renderMetrics();
      this.renderToursTable();
      this.renderPortfolioAnalytics();
    });

    window.addEventListener("savedSearchesUpdated", () => {
      this.renderSavedSearchesTable();
      this.renderPortfolioAnalytics();
    });

    window.addEventListener("priceAlertsUpdated", () => {
      this.renderPriceAlertsTable();
      this.renderPortfolioAnalytics();
    });

    window.addEventListener("currencyChanged", () => {
      this.renderPriceAlertsTable();
      this.renderPortfolioAnalytics();
    });
  },

  /**
   * Renders user info in sidebar.
   */
  renderUserProfile() {
    const user = Auth.getUser();
    if (!user) return;

    const avatarEl = document.getElementById("dashUserAvatar");
    const nameEl = document.getElementById("dashUserName");
    const roleEl = document.getElementById("dashUserRole");
    const emailEl = document.getElementById("dashUserEmail");

    if (avatarEl) avatarEl.src = user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80";
    if (nameEl) nameEl.textContent = user.fullName;
    if (roleEl) roleEl.textContent = user.role === "agent" ? "Verified Real Estate Agent" : "Registered Buyer";
    if (emailEl) emailEl.textContent = user.email;
  },

  /**
   * Renders Top Summary Metric Cards.
   */
  renderMetrics() {
    const properties = StorageManager.getProperties();
    const inquiries = StorageManager.getInquiries();
    const tours = StorageManager.getTours();

    const totalListingsEl = document.getElementById("metricTotalListings");
    const activeListingsEl = document.getElementById("metricActiveListings");
    const totalInquiriesEl = document.getElementById("metricTotalInquiries");
    const totalToursEl = document.getElementById("metricTotalTours");

    if (totalListingsEl) totalListingsEl.textContent = properties.length;
    if (activeListingsEl) activeListingsEl.textContent = properties.length;
    if (totalInquiriesEl) totalInquiriesEl.textContent = inquiries.length;
    if (totalToursEl) totalToursEl.textContent = tours.length;
  },

  /**
   * Renders My Properties Table.
   */
  renderPropertiesTable() {
    const tbody = document.getElementById("dashboardPropertiesTbody");
    if (!tbody) return;

    const properties = StorageManager.getProperties();

    if (properties.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="padding: 2rem; text-align: center; color: var(--text-muted);">
            No properties listed yet. <a href="./add-property.html" class="btn btn-primary btn-sm" style="margin-left: 0.5rem;">+ Add New Property</a>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = properties.map((p) => {
      const firstImg = p.images && p.images.length > 0 ? p.images[0] : App.getFallbackImage();
      const formattedPrice = App.formatPrice(p.price, p.listingType);

      return `
        <tr>
          <td>
            <div class="table-prop-cell">
              <img src="${firstImg}" alt="${p.title}" class="table-prop-thumb" onerror="this.src='${App.getFallbackImage()}';" />
              <div>
                <a href="./property-details.html?id=${p.id}" style="font-weight: 700; color: var(--primary);" title="View Property">${p.title}</a>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${p.city}, ${p.state}</div>
              </div>
            </div>
          </td>
          <td><span class="badge ${p.listingType === 'rent' ? 'badge-rent' : 'badge-sale'}">${p.listingType === 'rent' ? 'Rent' : 'Sale'}</span></td>
          <td>${p.propertyType}</td>
          <td style="font-weight: 700; color: var(--brand);">${formattedPrice}</td>
          <td>
            <span class="badge badge-sale">Active</span>
          </td>
          <td>
            <div style="display: flex; gap: 0.4rem;">
              <a href="./property-details.html?id=${p.id}" class="btn btn-ghost btn-sm btn-icon-only" title="View Details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </a>
              <a href="./add-property.html?edit=${p.id}" class="btn btn-outline btn-sm btn-icon-only" title="Edit Property">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </a>
              <button type="button" class="btn btn-danger-outline btn-sm btn-icon-only" title="Delete Property" onclick="DashboardController.promptDeleteProperty('${p.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  /**
   * Prompts user before deleting a property.
   */
  promptDeleteProperty(id) {
    this.propertiesToDeleteId = id;
    const prop = StorageManager.getPropertyById(id);
    const label = document.getElementById("deletePropName");
    if (label && prop) label.textContent = prop.title;
    App.openModal("deleteConfirmModal");
  },

  /**
   * Confirms and deletes property.
   */
  confirmDeleteProperty() {
    if (!this.propertiesToDeleteId) return;
    const success = StorageManager.deleteProperty(this.propertiesToDeleteId);
    App.closeModal("deleteConfirmModal");
    this.propertiesToDeleteId = null;

    if (success) {
      App.showToast("Property deleted successfully.", "info");
      this.renderMetrics();
      this.renderPropertiesTable();
    }
  },

  /**
   * Renders Inquiries Table.
   */
  renderInquiriesTable() {
    const tbody = document.getElementById("dashboardInquiriesTbody");
    if (!tbody) return;

    const inquiries = StorageManager.getInquiries();

    if (inquiries.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="padding: 2rem; text-align: center; color: var(--text-muted);">
            No customer inquiries received yet.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = inquiries.map(inq => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--primary);">${inq.senderName}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">${inq.senderEmail} | ${inq.senderPhone || 'No phone'}</div>
        </td>
        <td>
          <a href="./property-details.html?id=${inq.propertyId}" style="font-weight: 600; color: var(--brand);" title="View Property">
            ${inq.propertyTitle}
          </a>
        </td>
        <td style="max-width: 280px; font-size: 0.875rem; color: var(--text-muted);">
          "${inq.message}"
        </td>
        <td>
          <span class="badge ${inq.status === 'replied' ? 'badge-sale' : 'badge-featured'}">
            ${inq.status === 'replied' ? 'Replied' : 'New Lead'}
          </span>
        </td>
        <td>
          <div style="display: flex; gap: 0.4rem;">
            <a href="mailto:${inq.senderEmail}?subject=Re: Inquiry for ${encodeURIComponent(inq.propertyTitle)}" class="btn btn-primary btn-sm" title="Email Client" onclick="DashboardController.markInquiryReplied('${inq.id}')">
              Reply
            </a>
            <button class="btn btn-danger-outline btn-sm btn-icon-only" title="Delete Inquiry" onclick="DashboardController.deleteInquiry('${inq.id}')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  markInquiryReplied(id) {
    StorageManager.updateInquiryStatus(id, "replied");
    this.renderInquiriesTable();
  },

  deleteInquiry(id) {
    StorageManager.deleteInquiry(id);
    App.showToast("Inquiry deleted.", "info");
    this.renderMetrics();
    this.renderInquiriesTable();
  },

  /**
   * Renders Site Visits & Tours Table.
   */
  renderToursTable() {
    const tbody = document.getElementById("dashboardToursTbody");
    if (!tbody) return;

    const tours = StorageManager.getTours();

    if (tours.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="padding: 2.5rem 1rem; text-align: center; color: var(--text-muted);">
            <div style="font-size: 1.75rem; margin-bottom: 0.5rem;">📅</div>
            <strong>No site visits scheduled yet.</strong>
            <p style="margin: 0.25rem 0 0; font-size: 0.85rem;">When buyers schedule an in-person or live video tour, they will appear here.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = tours.map((t) => {
      const modeBadge = t.tourType === "video_call"
        ? `<span class="badge badge-rent">📹 Live Video Tour</span>`
        : `<span class="badge badge-sale">🏢 In-Person Visit</span>`;

      const statusBadge = t.status === "cancelled"
        ? `<span class="badge" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;">Cancelled</span>`
        : `<span class="badge badge-featured">✓ Confirmed</span>`;

      const formattedDate = new Date(t.tourDate).toLocaleDateString("en-IN", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
      });

      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--primary);">${t.clientName}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
              <a href="tel:${t.clientPhone}" style="color: inherit;">${t.clientPhone}</a>
            </div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">${t.clientEmail}</div>
          </td>
          <td>
            <a href="./property-details.html?id=${t.propertyId}" style="font-weight: 700; color: var(--primary);" title="View Property">
              ${t.propertyTitle}
            </a>
            ${t.notes ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem; max-width: 260px;">Note: "${t.notes}"</div>` : ""}
          </td>
          <td>${modeBadge}</td>
          <td>
            <strong style="display: block; font-size: 0.875rem;">${formattedDate}</strong>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${t.timeSlot}</span>
          </td>
          <td>${statusBadge}</td>
          <td>
            <div style="display: flex; gap: 0.4rem; align-items: center;">
              ${t.status !== "cancelled" ? `
                <button class="btn btn-outline btn-xs" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" title="Cancel appointment" onclick="DashboardController.cancelTour('${t.id}')">
                  Cancel
                </button>
              ` : `
                <button class="btn btn-primary btn-xs" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" title="Reconfirm appointment" onclick="DashboardController.confirmTour('${t.id}')">
                  Reconfirm
                </button>
              `}
              <button class="btn btn-danger-outline btn-xs btn-icon-only" title="Delete record" onclick="DashboardController.deleteTour('${t.id}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  cancelTour(id) {
    StorageManager.updateTourStatus(id, "cancelled");
    App.showToast("Site visit appointment cancelled.", "info");
    this.renderToursTable();
  },

  confirmTour(id) {
    StorageManager.updateTourStatus(id, "confirmed");
    App.showToast("Site visit reconfirmed with client.", "success");
    this.renderToursTable();
  },

  deleteTour(id) {
    StorageManager.deleteTour(id);
    App.showToast("Tour appointment deleted.", "info");
    this.renderMetrics();
    this.renderToursTable();
  },

  /**
   * Renders Saved Search Alerts Table.
   */
  renderSavedSearchesTable() {
    const tbody = document.getElementById("dashboardSearchesTbody");
    const countBadge = document.getElementById("savedSearchesCountBadge");
    const searches = StorageManager.getSavedSearches();
    const allProps = StorageManager.getProperties();

    if (countBadge) {
      if (searches.length > 0) {
        countBadge.style.display = "inline-block";
        countBadge.textContent = searches.length;
      } else {
        countBadge.style.display = "none";
      }
    }

    if (!tbody) return;

    if (searches.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center" style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
            No saved search alerts yet. You can save customized filter criteria from our 
            <a href="./properties.html" class="btn btn-outline btn-xs" style="margin-left: 0.5rem;">Explore Properties</a> page.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = searches.map(s => {
      const f = s.filters || {};
      const chips = [];
      if (f.city && f.city !== "all") chips.push(`City: ${f.city}`);
      if (f.propertyType && f.propertyType !== "all") chips.push(`Type: ${f.propertyType}`);
      if (f.listingType && f.listingType !== "all") chips.push(`For: ${f.listingType === "rent" ? "Rent" : "Sale"}`);
      if (f.bedrooms && f.bedrooms !== "all") chips.push(`BHK: ${f.bedrooms} BHK`);
      if (f.maxPrice) chips.push(`Max: ${App.formatPrice(f.maxPrice)}`);

      // Count matching properties in current dataset
      const matchingCount = allProps.filter(p => {
        if (f.city && f.city !== "all" && p.city.toLowerCase() !== f.city.toLowerCase()) return false;
        if (f.propertyType && f.propertyType !== "all" && p.propertyType.toLowerCase() !== f.propertyType.toLowerCase()) return false;
        if (f.listingType && f.listingType !== "all" && p.listingType !== f.listingType) return false;
        if (f.bedrooms && f.bedrooms !== "all" && String(p.bedrooms) !== String(f.bedrooms)) return false;
        if (f.maxPrice && p.price > f.maxPrice) return false;
        return true;
      }).length;

      const dateStr = s.createdAt 
        ? new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : "Recent";

      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--primary); margin-bottom: 0.35rem; font-size: 0.95rem;">
              ${s.title}
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.3rem;">
              ${chips.length > 0 ? chips.map(c => `<span class="badge" style="background:var(--bg-card);border:1px solid var(--border);font-size:0.75rem;padding:0.2rem 0.5rem;">${c}</span>`).join("") : '<span class="badge badge-outline" style="font-size:0.75rem;">All Criteria</span>'}
            </div>
          </td>
          <td>
            <span class="badge" style="background: rgba(59,130,246,0.1); color: var(--brand); font-size: 0.75rem; font-weight: 600; text-transform: capitalize;">
              ${s.frequency || "Instant"}
            </span>
          </td>
          <td>
            <span style="font-size: 0.85rem; color: var(--text-muted);">${dateStr}</span>
          </td>
          <td>
            <span class="badge ${matchingCount > 0 ? 'badge-rent' : 'badge-outline'}" style="font-weight: 700; font-size: 0.8rem;">
              ${matchingCount} ${matchingCount === 1 ? 'property' : 'properties'}
            </span>
          </td>
          <td>
            <div style="display: flex; gap: 0.4rem; align-items: center;">
              <a href="./properties.html${s.queryString || ''}" class="btn btn-primary btn-xs" style="padding: 0.3rem 0.65rem; font-size: 0.78rem;" title="Re-run search filters">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: -1px; margin-right: 2px;"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                Re-run
              </a>
              <button class="btn btn-danger-outline btn-xs btn-icon-only" title="Delete alert" onclick="DashboardController.deleteSavedSearch('${s.id}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  deleteSavedSearch(id) {
    StorageManager.deleteSavedSearch(id);
    App.showToast("Saved search alert deleted.", "info");
    this.renderSavedSearchesTable();
  },

  /**
   * Renders Active Price Drop Alerts Table.
   */
  renderPriceAlertsTable() {
    const tbody = document.getElementById("dashboardPriceAlertsTbody");
    const badge = document.getElementById("priceAlertsCountBadge");
    if (!tbody) return;

    const alerts = StorageManager.getPriceAlerts();

    if (badge) {
      badge.textContent = alerts.length;
      badge.style.display = alerts.length > 0 ? "inline-block" : "none";
    }

    if (alerts.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🔔</div>
            <p style="margin: 0; font-size: 0.95rem;">No active price drop alerts right now.</p>
            <p style="margin: 0.25rem 0 0.75rem; font-size: 0.8rem;">Browse properties and click "Price Alert" to track market discounts!</p>
            <a href="./properties.html" class="btn btn-primary btn-sm">Explore Listings</a>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = alerts.map((a) => {
      // Find up-to-date live property from storage
      const liveProp = StorageManager.getPropertyById(a.propertyId);
      const currentPrice = liveProp ? liveProp.price : a.propertyPrice;
      const thumb = (liveProp && liveProp.images && liveProp.images[0]) || a.propertyImage || App.getFallbackImage();
      const title = liveProp ? liveProp.title : a.propertyTitle;
      const formattedCurrent = App.formatPrice(currentPrice, liveProp ? liveProp.listingType : "sale");
      const formattedTarget = App.formatPrice(a.targetPrice, liveProp ? liveProp.listingType : "sale");

      // Check if price has dropped below target
      const isTriggered = liveProp && liveProp.price < a.propertyPrice;

      const channelLabel = a.notificationMethod === "email" ? "✉️ Email" : "✉️ Email + 💬 WhatsApp";

      return `
        <tr>
          <td>
            <div class="table-prop-cell">
              <img src="${thumb}" alt="${title}" class="table-prop-thumb" onerror="this.src='${App.getFallbackImage()}';" />
              <div>
                <a href="./property-details.html?id=${a.propertyId}" class="table-prop-title" style="font-weight: 700; color: var(--primary);">
                  ${title}
                </a>
                <span class="table-prop-loc">${a.propertyCity || (liveProp ? liveProp.city : "India")}</span>
              </div>
            </div>
          </td>
          <td>
            <strong style="color: var(--text-main);">${formattedCurrent}</strong>
          </td>
          <td>
            <span class="badge" style="background: rgba(59,130,246,0.1); color: var(--brand); font-size: 0.75rem; font-weight: 600;">
              ${a.thresholdLabel || a.threshold}
            </span>
          </td>
          <td>
            <strong style="color: var(--brand);">${formattedTarget}</strong>
          </td>
          <td>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
              <div>${channelLabel}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); opacity: 0.85;">${a.userEmail}</div>
            </div>
          </td>
          <td>
            ${isTriggered
              ? '<span class="badge badge-rent" style="font-size: 0.75rem; font-weight: 700;">🎉 Price Cut Detected!</span>'
              : '<span class="badge badge-sale" style="font-size: 0.75rem; font-weight: 700;">● Active Tracking</span>'
            }
          </td>
          <td>
            <div style="display: flex; gap: 0.4rem; align-items: center;">
              <a href="./property-details.html?id=${a.propertyId}" class="btn btn-outline btn-xs" style="padding: 0.3rem 0.65rem; font-size: 0.78rem;" title="View Property">
                View
              </a>
              <button class="btn btn-danger-outline btn-xs btn-icon-only" title="Unsubscribe Alert" onclick="DashboardController.deletePriceAlert('${a.id}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  deletePriceAlert(id) {
    StorageManager.deletePriceAlert(id);
    App.showToast("Price drop alert unsubscribed.", "info");
    this.renderPriceAlertsTable();
  },

  /**
   * Renders Portfolio Valuation, Category Breakdown, City Value & Lead Funnel Analytics.
   */
  renderPortfolioAnalytics() {
    const kpiGrid = document.getElementById("analyticsKpiGrid");
    const catBars = document.getElementById("analyticsCategoryBars");
    const cityBars = document.getElementById("analyticsCityBars");
    const funnelEl = document.getElementById("analyticsFunnelSteps");
    if (!kpiGrid || !catBars || !cityBars || !funnelEl) return;

    const properties = StorageManager.getProperties();
    const inquiries = StorageManager.getInquiries();
    const tours = StorageManager.getTours();
    const alerts = StorageManager.getPriceAlerts();
    const favorites = StorageManager.getFavorites();

    const saleProps = properties.filter(p => p.listingType === "sale");
    const rentProps = properties.filter(p => p.listingType === "rent");
    const totalSaleValue = saleProps.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    const avgSaleTicket = saleProps.length > 0 ? Math.round(totalSaleValue / saleProps.length) : 0;
    const monthlyRentPotential = rentProps.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    const featuredPct = properties.length > 0
      ? Math.round((properties.filter(p => p.featured).length / properties.length) * 100)
      : 0;

    kpiGrid.innerHTML = `
      <div class="dash-kpi-card">
        <span class="dash-kpi-label">Sale Portfolio Valuation</span>
        <strong class="dash-kpi-val" style="color: var(--brand);">${App.formatPrice(totalSaleValue, "sale")}</strong>
        <span class="dash-kpi-sub">${saleProps.length} active sale assets</span>
      </div>
      <div class="dash-kpi-card">
        <span class="dash-kpi-label">Avg. Sale Ticket Size</span>
        <strong class="dash-kpi-val">${App.formatPrice(avgSaleTicket, "sale")}</strong>
        <span class="dash-kpi-sub">Across verified cities</span>
      </div>
      <div class="dash-kpi-card">
        <span class="dash-kpi-label">Monthly Rental Roll</span>
        <strong class="dash-kpi-val" style="color: #10b981;">${App.formatPrice(monthlyRentPotential, "rent")}</strong>
        <span class="dash-kpi-sub">${rentProps.length} active rental units</span>
      </div>
      <div class="dash-kpi-card">
        <span class="dash-kpi-label">Featured Share</span>
        <strong class="dash-kpi-val">${featuredPct}%</strong>
        <span class="dash-kpi-sub">Promoted inventory ratio</span>
      </div>
    `;

    // Category distribution
    const catCounts = {};
    properties.forEach(p => {
      const cat = p.propertyType || "Other";
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    });
    const catRows = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
    const totalCount = Math.max(properties.length, 1);

    catBars.innerHTML = catRows.map(([cat, count]) => {
      const pct = Math.round((count / totalCount) * 100);
      return `
        <div class="dash-bar-item">
          <div class="dash-bar-labels">
            <strong>${cat}</strong>
            <span>${count} listing${count === 1 ? "" : "s"} (${pct}%)</span>
          </div>
          <div class="dash-bar-track">
            <div class="dash-bar-fill" style="width: ${Math.max(8, pct)}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    // Top cities by valuation
    const cityVals = {};
    saleProps.forEach(p => {
      const city = p.city || "Other";
      if (!cityVals[city]) cityVals[city] = { city, value: 0, count: 0 };
      cityVals[city].value += Number(p.price) || 0;
      cityVals[city].count += 1;
    });
    const topCities = Object.values(cityVals).sort((a, b) => b.value - a.value).slice(0, 5);
    const maxCityVal = Math.max(...topCities.map(c => c.value), 1);

    cityBars.innerHTML = topCities.length === 0
      ? `<p style="font-size: 0.85rem; color: var(--text-muted);">No sale properties available to rank by city.</p>`
      : topCities.map(c => {
          const pct = Math.max(12, Math.round((c.value / maxCityVal) * 100));
          return `
            <div class="dash-bar-item">
              <div class="dash-bar-labels">
                <strong>${c.city} (${c.count})</strong>
                <span>${App.formatPrice(c.value, "sale")}</span>
              </div>
              <div class="dash-bar-track">
                <div class="dash-bar-fill dash-bar-fill-green" style="width: ${pct}%;"></div>
              </div>
            </div>
          `;
        }).join("");

    // Conversion Funnel
    const funnelStages = [
      { label: "Active Listings", val: properties.length, desc: "Published catalog supply" },
      { label: "Saved + Price Alerts", val: favorites.length + alerts.length, desc: "High-intent buyer watchlists" },
      { label: "Customer Inquiries", val: inquiries.length, desc: "Direct lead messages received" },
      { label: "Scheduled Site Tours", val: tours.length, desc: "Confirmed in-person / video visits" }
    ];

    funnelEl.innerHTML = funnelStages.map((s, idx) => `
      <div class="dash-funnel-card">
        <div class="dash-funnel-step">Stage ${idx + 1}</div>
        <div class="dash-funnel-num">${s.val}</div>
        <div class="dash-funnel-label">${s.label}</div>
        <div class="dash-funnel-desc">${s.desc}</div>
      </div>
    `).join("");
  },

  toggleExportMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById("dashboardExportDropdown");
    if (!menu) return;
    const isShowing = menu.style.display === "block";
    menu.style.display = isShowing ? "none" : "block";
  },

  exportProperties(format = "csv") {
    const properties = StorageManager.getProperties();
    const menu = document.getElementById("dashboardExportDropdown");
    if (menu) menu.style.display = "none";

    if (properties.length === 0) {
      App.showToast("No properties to export.", "warning");
      return;
    }

    const timestamp = new Date().toISOString().split("T")[0];

    if (format === "json") {
      App.exportToJson(`estatehub-properties-${timestamp}.json`, properties);
      App.showToast(`Exported ${properties.length} properties as JSON.`, "success");
      return;
    }

    const headers = [
      "ID",
      "Title",
      "Listing Type",
      "Property Type",
      "Price (INR)",
      "City",
      "State",
      "Address",
      "Bedrooms",
      "Bathrooms",
      "Area (sqft)",
      "Furnishing",
      "Featured",
      "Agent Name",
      "Agent Phone"
    ];

    const rows = properties.map(p => [
      p.id,
      p.title,
      p.listingType === "rent" ? "Rent" : "Sale",
      p.propertyType,
      p.price,
      p.city,
      p.state,
      p.address,
      p.bedrooms || 0,
      p.bathrooms || 0,
      p.area || 0,
      p.furnishedStatus || "Semi-Furnished",
      p.featured ? "Yes" : "No",
      p.agent ? p.agent.name : "",
      p.agent ? p.agent.phone : ""
    ]);

    App.exportToCsv(`estatehub-inventory-${timestamp}.csv`, headers, rows);
    App.showToast(`Exported ${properties.length} properties to CSV spreadsheet.`, "success");
  },

  /**
   * Binds dashboard events.
   */
  bindEvents() {
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener("click", () => {
        this.confirmDeleteProperty();
      });
    }

    // Close export dropdown when clicking outside
    document.addEventListener("click", (e) => {
      const menu = document.getElementById("dashboardExportDropdown");
      const btn = document.getElementById("exportDashboardBtn");
      if (menu && menu.style.display === "block") {
        if (!btn || (!btn.contains(e.target) && !menu.contains(e.target))) {
          menu.style.display = "none";
        }
      }
    });

    // Tab switching
    document.querySelectorAll(".dash-tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const tab = btn.dataset.tab;
        document.querySelectorAll(".dash-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        document.querySelectorAll(".dash-tab-pane").forEach(pane => {
          pane.style.display = pane.id === `tab-${tab}` ? "block" : "none";
        });
      });
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("dashboardContainer")) {
    DashboardController.init();
  }
});
