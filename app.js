/* =========================================
   Sundarban Trails - Interactive Features
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Hero Destination Slider (Home Page)
  const slides = document.querySelectorAll(".hero-slider .slide");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");
  let currentSlide = 0;

  function showSlide(index) {
    if (!slides.length) return;
    slides.forEach((slide) => slide.classList.remove("active"));
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add("active");
  }

  if (prevBtn && nextBtn && slides.length) {
    prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
    nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));
    setInterval(() => showSlide(currentSlide + 1), 6000);
  }

  // 2. Scroll-to-Top Button (All Pages)
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.style.display = window.scrollY > 250 ? "flex" : "none";
    });
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 3. Destination Region + Price-Range Filter (Destinations Page)
  const regionFilter = document.getElementById("regionFilter");
  const priceFilter = document.getElementById("priceFilter");
  const priceValue = document.getElementById("priceValue");
  const resetFilters = document.getElementById("resetFilters");
  const destinationItems = document.querySelectorAll(".destination-item");
  const noResultsMsg = document.getElementById("noResultsMsg");

  function filterDestinations() {
    if (!regionFilter || !priceFilter) return;
    const selectedRegion = regionFilter.value;
    const maxPrice = parseInt(priceFilter.value, 10);
    priceValue.textContent = `৳${maxPrice.toLocaleString()}`;

    let visibleCount = 0;
    destinationItems.forEach((item) => {
      const itemRegion = item.getAttribute("data-region");
      const itemPrice = parseInt(item.getAttribute("data-price"), 10);
      const matchesRegion = selectedRegion === "all" || itemRegion === selectedRegion;
      const matchesPrice = itemPrice <= maxPrice;

      if (matchesRegion && matchesPrice) {
        item.classList.remove("d-none");
        visibleCount++;
      } else {
        item.classList.add("d-none");
      }
    });

    if (noResultsMsg) {
      noResultsMsg.classList.toggle("d-none", visibleCount > 0);
    }
  }

  if (regionFilter && priceFilter) {
    regionFilter.addEventListener("change", filterDestinations);
    priceFilter.addEventListener("input", filterDestinations);
    resetFilters.addEventListener("click", () => {
      regionFilter.value = "all";
      priceFilter.value = "12000";
      filterDestinations();
    });
  }

  // 4. Dynamic Destination Detail Loader (Destination Detail Page)
  const detailTitle = document.getElementById("detailTitle");
  if (detailTitle) {
    const params = new URLSearchParams(window.location.search);
    const dest = params.get("dest");
    const destinationData = {
      coxsbazar: {
        region: "Coastal",
        title: "Cox's Bazar Beach Retreat",
        subtitle: "3 Days / 2 Nights enjoying the longest natural sea beach, Marine Drive, and Inani.",
        price: "৳6,500 per person",
        img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        days: [
          ["Day 1: Arrival & Laboni Beach Sunset", "Morning check-in at beachfront hotel, afternoon walk along Sugandha and Laboni points."],
          ["Day 2: Marine Drive, Himchari & Inani", "Scenic coastal drive to Himchari waterfall and coral stones at Inani Beach."],
          ["Day 3: Burmese Market & Departure", "Morning shopping for local handicrafts before afternoon bus departure to Dhaka."]
        ]
      },
      sylhet: {
        region: "Tea & Wetlands",
        title: "Sylhet & Sreemangal Trail",
        subtitle: "2 Days / 1 Night across emerald tea gardens and freshwater swamp forests.",
        price: "৳5,500 per person",
        img: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=900&q=80",
        days: [
          ["Day 1: Lawachara Forest & Tea Estates", "Guided walk in Lawachara National Park and Seven-Layer Tea tasting in Sreemangal."],
          ["Day 2: Ratargul Swamp Forest & Return", "Country boat ride inside Ratargul submerged forest before evening return to Dhaka."]
        ]
      },
      bandarban: {
        region: "Chittagong Hill Tracts",
        title: "Bandarban Cloud & Peak Trek",
        subtitle: "3 Days / 2 Nights exploring cloud-topped peaks and serene mountain lakes.",
        price: "৳9,500 per person",
        img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        days: [
          ["Day 1: Nilachal & Meghla Resort", "Arrival in Bandarban town and sunset view from Nilachal peak."],
          ["Day 2: Chimbuk & Nilgiri Expedition", "4x4 jeep excursion above the clouds at Nilgiri with traditional hill lunch."],
          ["Day 3: Shoilo Propat & Return", "Visit Shoilo Propat waterfall and local market before returning to Dhaka."]
        ]
      }
    };

    if (dest && destinationData[dest]) {
      const info = destinationData[dest];
      document.getElementById("breadcrumbDest").textContent = info.title;
      document.getElementById("detailRegion").textContent = info.region;
      detailTitle.textContent = info.title;
      document.getElementById("detailSubtitle").textContent = info.subtitle;
      document.getElementById("detailPrice").textContent = info.price;
      document.getElementById("detailImg").src = info.img;
      document.getElementById("itineraryList").innerHTML = info.days
        .map(
          (d) => `<div class="list-group-item p-3"><h3 class="h5 fw-bold text-success">${d[0]}</h3><p class="mb-0 text-muted">${d[1]}</p></div>`
        )
        .join("");
    }
  }

  // 5. Booking Cost Estimator & Client-Side Validation (Booking Page)
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    const destSelect = document.getElementById("destination");
    const travelersInput = document.getElementById("travelers");
    const addonChecks = document.querySelectorAll(".addon-check");
    const travelDateInput = document.getElementById("travelDate");

    // Set minimum selectable date to today in date picker
    const todayStr = new Date().toISOString().split("T")[0];
    travelDateInput.setAttribute("min", todayStr);

    function updateCostEstimate() {
      const basePrice = parseInt(destSelect.value, 10) || 0;
      const count = Math.max(0, parseInt(travelersInput.value, 10) || 0);

      let addonPerPerson = 0;
      addonChecks.forEach((chk) => {
        if (chk.checked) addonPerPerson += parseInt(chk.value, 10);
      });

      const baseSubtotal = basePrice * count;
      const addonTotal = addonPerPerson * count;
      const grossTotal = baseSubtotal + addonTotal;
      const discount = count >= 5 ? Math.round(grossTotal * 0.1) : 0;
      const finalTotal = grossTotal - discount;

      document.getElementById("subtotalDisplay").textContent = `৳${baseSubtotal.toLocaleString()}`;
      document.getElementById("addonDisplay").textContent = `৳${addonTotal.toLocaleString()}`;
      document.getElementById("discountDisplay").textContent = `-৳${discount.toLocaleString()}`;
      document.getElementById("finalTotalDisplay").textContent = `৳${finalTotal.toLocaleString()}`;
    }

    destSelect.addEventListener("change", updateCostEstimate);
    travelersInput.addEventListener("input", updateCostEstimate);
    addonChecks.forEach((chk) => chk.addEventListener("change", updateCostEstimate));
    updateCostEstimate();

    document.getElementById("resetBookingBtn").addEventListener("click", () => {
      setTimeout(updateCostEstimate, 10);
      document.getElementById("bookingSuccessMsg").classList.add("d-none");
    });

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      const fullName = document.getElementById("fullName").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const travelDate = travelDateInput.value;
      const travelers = parseInt(travelersInput.value, 10);

      // Clear previous errors
      ["nameError", "emailError", "phoneError", "dateError", "travelersError"].forEach(
        (id) => (document.getElementById(id).textContent = "")
      );

      if (fullName.length < 3) {
        document.getElementById("nameError").textContent = "Please enter your full name (at least 3 characters).";
        isValid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById("emailError").textContent = "Please enter a valid email address.";
        isValid = false;
      }

      if (!/^(?:\+88|88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
        document.getElementById("phoneError").textContent = "Please enter a valid Bangladeshi phone number (e.g., 01712345678).";
        isValid = false;
      }

      const selectedDate = new Date(travelDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!travelDate || selectedDate < today) {
        document.getElementById("dateError").textContent = "Travel date cannot be in the past. Please choose today or a future date.";
        isValid = false;
      }

      if (isNaN(travelers) || travelers < 1) {
        document.getElementById("travelersError").textContent = "Number of travellers must be at least 1.";
        isValid = false;
      }

      if (isValid) {
        const successBox = document.getElementById("bookingSuccessMsg");
        successBox.textContent = `Thank you, ${fullName}! Your booking inquiry for ${travelers} traveller(s) on ${travelDate} has been received. Estimated Total: ${document.getElementById("finalTotalDisplay").textContent}.`;
        successBox.classList.remove("d-none");
      }
    });
  }

  // 6. FAQ Accordion & Contact Form Validation (Contact Page)
  const faqQuestions = document.querySelectorAll(".faq-question");
  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen);
      btn.querySelector(".faq-icon").textContent = isOpen ? "−" : "+";
    });
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const subject = document.getElementById("contactSubject").value.trim();
      const message = document.getElementById("contactMessage").value.trim();

      ["contactNameError", "contactEmailError", "contactSubjectError", "contactMessageError"].forEach(
        (id) => (document.getElementById(id).textContent = "")
      );

      if (name.length < 2) {
        document.getElementById("contactNameError").textContent = "Please enter your name.";
        isValid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById("contactEmailError").textContent = "Please enter a valid email address.";
        isValid = false;
      }
      if (subject.length < 3) {
        document.getElementById("contactSubjectError").textContent = "Please enter a subject.";
        isValid = false;
      }
      if (message.length < 10) {
        document.getElementById("contactMessageError").textContent = "Message must be at least 10 characters long.";
        isValid = false;
      }

      if (isValid) {
        const successMsg = document.getElementById("contactSuccessMsg");
        successMsg.textContent = `Thanks for reaching out, ${name}! Our Dhaka support team will reply to ${email} shortly.`;
        successMsg.classList.remove("d-none");
        contactForm.reset();
      }
    });
  }
});