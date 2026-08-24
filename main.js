(function () {
  "use strict";
  // ELLA Home Decor — classic script, IIFE pattern, no imports.

  var data = window.__BRAND__ || { products: [], categories: [] };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };
  var safe = function (fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  };
  var money = function (n) { return "$" + Math.round(n).toString(); };
  var starString = function (rating) {
    var full = Math.round(rating);
    return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
  };

  var CART_KEY = "ella_cart";
  var WISHLIST_KEY = "ella_wishlist";

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function writeCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function cartCount(cart) {
    return cart.reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
  }

  /* ---------------------------------------------------------------
     Footer year
     --------------------------------------------------------------- */
  function initYear() {
    var y = new Date().getFullYear();
    $$("[data-year]").forEach(function (el) { el.textContent = y; });
  }

  /* ---------------------------------------------------------------
     Sticky nav state
     --------------------------------------------------------------- */
  function initNavScroll() {
    var header = $("[data-site-header]");
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 12) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------- */
  function initMobileMenu() {
    var toggle = $("[data-nav-toggle]");
    var menu = $("[data-mobile-menu]");
    var closeBtn = $("[data-nav-close]");
    if (!toggle || !menu) return;

    var open = function () {
      menu.classList.add("is-open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };
    var close = function () {
      menu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    toggle.addEventListener("click", function () {
      menu.classList.contains("is-open") ? close() : open();
    });
    if (closeBtn) closeBtn.addEventListener("click", close);
    $$("a", menu).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------------------------------------------------------------
     Scroll reveals — threshold low + 6s safety net (gotcha A.8)
     --------------------------------------------------------------- */
  function initReveals() {
    var targets = $$(".reveal");
    if (!targets.length) return;

    if (typeof IntersectionObserver === "undefined") {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });

    targets.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      targets.forEach(function (el) {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ---------------------------------------------------------------
     Count-up stats (about.html)
     --------------------------------------------------------------- */
  function initCountUp() {
    var targets = $$("[data-count-to]");
    if (!targets.length || typeof IntersectionObserver === "undefined") return;

    var animate = function (el) {
      var end = parseFloat(el.getAttribute("data-count-to")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = reduced ? 500 : 1400;
      var start = null;
      var step = function (ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01 });
    targets.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      targets.forEach(function (el) {
        if (el.textContent === "0" && el.getBoundingClientRect().top < window.innerHeight) {
          animate(el);
        }
      });
    }, 6000);
  }

  /* ---------------------------------------------------------------
     Cart badge — runs on every page
     --------------------------------------------------------------- */
  function refreshCartBadge() {
    var count = cartCount(readCart());
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = count;
      el.classList.toggle("is-visible", count > 0);
    });
  }

  /* ---------------------------------------------------------------
     Gallery filter chips
     --------------------------------------------------------------- */
  function initGalleryFilter() {
    var group = $("[data-filter-group]");
    var grid = $("[data-product-grid]");
    var countEl = $("[data-gallery-count]");
    if (!group || !grid) return;

    var cards = $$(".product-card", grid);

    var apply = function (filter) {
      var visible = 0;
      cards.forEach(function (card) {
        var match = filter === "all" || card.getAttribute("data-category") === filter;
        card.style.display = match ? "" : "none";
        if (match) visible++;
      });
      if (countEl) countEl.textContent = visible + (visible === 1 ? " cushion" : " cushions");
    };

    group.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      $$("[data-filter]", group).forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      apply(btn.getAttribute("data-filter"));
    });
  }

  /* ---------------------------------------------------------------
     Accordion (product detail)
     --------------------------------------------------------------- */
  function initAccordion() {
    $$(".pd-accordion-item").forEach(function (item) {
      var trigger = $(".pd-accordion-trigger", item);
      if (!trigger || trigger.dataset.bound) return;
      trigger.dataset.bound = "1";
      trigger.addEventListener("click", function () {
        var isOpen = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });
  }

  /* ---------------------------------------------------------------
     Lightbox zoom (product detail)
     --------------------------------------------------------------- */
  function initLightbox() {
    var box = $("[data-lightbox]");
    var img = $("[data-lightbox-img]", box);
    var closeBtn = $("[data-lightbox-close]", box);
    var main = $("[data-pd-main]");
    if (!box || !main) return;

    var open = function () {
      var src = main.getAttribute("data-zoom-src");
      var alt = $("[data-pd-main-img]", main) ? $("[data-pd-main-img]", main).alt : "";
      img.src = src;
      img.alt = alt;
      box.classList.add("is-open");
      box.setAttribute("aria-hidden", "false");
    };
    var close = function () {
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
    };

    main.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* ---------------------------------------------------------------
     Quantity stepper (product detail)
     --------------------------------------------------------------- */
  function initQtyStepper() {
    var minus = $("[data-qty-minus]");
    var plus = $("[data-qty-plus]");
    var input = $("[data-qty-input]");
    if (!minus || !plus || !input) return;

    var clamp = function (n) { return Math.max(1, Math.min(10, n)); };
    minus.addEventListener("click", function () {
      input.value = clamp((parseInt(input.value, 10) || 1) - 1);
    });
    plus.addEventListener("click", function () {
      input.value = clamp((parseInt(input.value, 10) || 1) + 1);
    });
  }

  /* ---------------------------------------------------------------
     Wishlist toggle (product detail)
     --------------------------------------------------------------- */
  function initWishlist(productId) {
    var btn = $("[data-wishlist]");
    if (!btn) return;
    var read = function () {
      try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch (e) { return []; }
    };
    var write = function (list) {
      try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(list)); } catch (e) {}
    };
    var list = read();
    var active = productId && list.indexOf(productId) !== -1;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");

    btn.addEventListener("click", function () {
      if (!productId) return;
      var current = read();
      var idx = current.indexOf(productId);
      if (idx === -1) { current.push(productId); }
      else { current.splice(idx, 1); }
      write(current);
      var isActive = current.indexOf(productId) !== -1;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  /* ---------------------------------------------------------------
     Product detail page — populate from window.__BRAND__ by ?id=
     --------------------------------------------------------------- */
  function buildRelatedCard(product) {
    return (
      '<article class="product-card" data-category="' + escHTML(product.category) + '">' +
        '<div class="product-card-media">' +
          '<img src="' + escHTML(product.images[0]) + '" alt="' + escHTML(product.name) + '" loading="lazy" decoding="async" />' +
          '<div class="product-card-quick"><a href="product-detail.html?id=' + escHTML(product.id) + '" class="btn btn-primary">View Details</a></div>' +
        '</div>' +
        '<div class="product-card-body">' +
          '<p class="product-card-cat">' + escHTML(product.collection) + '</p>' +
          '<h3 class="product-card-name"><a href="product-detail.html?id=' + escHTML(product.id) + '">' + escHTML(product.name) + '</a></h3>' +
          '<p class="product-card-desc">' + escHTML(product.shortDesc) + '</p>' +
          '<div class="product-card-foot">' +
            '<span class="product-card-price">' + money(product.price) + '</span>' +
            '<span class="stars" aria-label="' + product.rating + ' out of 5 stars">' + starString(product.rating) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function initProductDetail() {
    var panel = $(".pd-panel");
    if (!panel || !data.products || !data.products.length) return;

    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    var product = data.products.filter(function (p) { return p.id === id; })[0] || data.products[0];

    document.title = product.name + " — ELLA Home Decor";
    var metaDesc = $("[data-pd-meta-desc]");
    if (metaDesc) metaDesc.setAttribute("content", product.shortDesc + " Fair trade, handcrafted by artisans partnered with Agrotextiles Peruanos.");

    var crumb = $("[data-pd-crumb]");
    if (crumb) crumb.textContent = product.name;

    var collectionLink = $("[data-pd-collection]");
    if (collectionLink) collectionLink.textContent = product.collection;

    var nameEl = $("[data-pd-name]");
    if (nameEl) nameEl.textContent = product.name;

    var starsEl = $("[data-pd-stars]");
    if (starsEl) { starsEl.textContent = starString(product.rating); starsEl.setAttribute("aria-label", product.rating + " out of 5 stars"); }

    var reviewsEl = $("[data-pd-reviews]");
    if (reviewsEl) reviewsEl.textContent = product.reviews;

    var descEl = $("[data-pd-desc]");
    if (descEl) descEl.textContent = product.longDesc;

    var stockEl = $("[data-pd-stock]");
    if (stockEl) {
      var lowStock = product.stock === "low-stock";
      stockEl.textContent = lowStock ? "Only a few left, ships next-day" : "In stock, ships next-day";
      stockEl.classList.toggle("is-low", lowStock);
    }

    var sizeEl = $("[data-pd-size]");
    if (sizeEl) sizeEl.textContent = product.size;
    var materialsEl = $("[data-pd-materials]");
    if (materialsEl) materialsEl.textContent = product.materials;
    var skuEl = $("[data-pd-sku]");
    if (skuEl) skuEl.textContent = product.sku;

    var includesEl = $("[data-pd-includes]");
    if (includesEl) includesEl.innerHTML = product.includes.map(function (i) { return "<li>" + escHTML(i) + "</li>"; }).join("");

    var select = $("[data-pd-options]");
    if (select) {
      select.innerHTML = product.options.map(function (opt, i) {
        var label = opt.delta === 0 ? opt.label + " — Included" : (opt.delta > 0 ? opt.label + " — +" + money(opt.delta) : opt.label + " — −" + money(Math.abs(opt.delta)));
        return '<option value="' + i + '">' + escHTML(label) + '</option>';
      }).join("");
    }

    var priceEl = $("[data-pd-price]");
    var updatePrice = function () {
      var idx = select ? parseInt(select.value, 10) : 0;
      var opt = product.options[idx] || product.options[0];
      var total = product.price + (opt ? opt.delta : 0);
      if (priceEl) {
        priceEl.innerHTML = (product.compareAt ? '<span class="was">' + money(product.compareAt) + '</span>' : "") + money(total);
      }
      return total;
    };
    updatePrice();
    if (select) select.addEventListener("change", updatePrice);

    /* Gallery: thumbnails + main image */
    var thumbsWrap = $("[data-pd-thumbs]");
    var mainWrap = $("[data-pd-main]");
    var mainImg = $("[data-pd-main-img]");
    if (thumbsWrap && mainWrap && mainImg && product.images.length) {
      if (product.images.length > 1) {
        thumbsWrap.style.display = "";
        thumbsWrap.innerHTML = product.images.map(function (src, i) {
          return '<button class="pd-thumb' + (i === 0 ? " is-active" : "") + '" data-pd-thumb-index="' + i + '"><img src="' + escHTML(src) + '" alt="' + escHTML(product.name) + ', view ' + (i + 1) + '" /></button>';
        }).join("");
      } else {
        thumbsWrap.style.display = "none";
      }
      mainImg.src = product.images[0];
      mainImg.alt = product.name;
      mainWrap.setAttribute("data-zoom-src", product.images[0]);

      thumbsWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-pd-thumb-index]");
        if (!btn) return;
        var idx = parseInt(btn.getAttribute("data-pd-thumb-index"), 10);
        var src = product.images[idx];
        mainImg.src = src;
        mainWrap.setAttribute("data-zoom-src", src);
        $$(".pd-thumb", thumbsWrap).forEach(function (t) { t.classList.remove("is-active"); });
        btn.classList.add("is-active");
      });
    }

    /* Add to bag */
    var addBtn = $("[data-add-to-bag]");
    var confirm = $("[data-pd-confirm]");
    var confirmText = $("[data-pd-confirm-text]");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        var qtyInput = $("[data-qty-input]");
        var qty = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;
        var idx = select ? parseInt(select.value, 10) : 0;
        var opt = product.options[idx] || product.options[0];
        var unitPrice = updatePrice();

        var cart = readCart();
        var lineId = product.id + "::" + idx;
        var existing = cart.filter(function (item) { return item.lineId === lineId; })[0];
        if (existing) { existing.qty += qty; }
        else {
          cart.push({
            lineId: lineId,
            id: product.id,
            name: product.name,
            option: opt ? opt.label : "",
            price: unitPrice,
            qty: qty,
          });
        }
        writeCart(cart);
        refreshCartBadge();

        if (confirm && confirmText) {
          confirmText.textContent = "Added " + qty + " to your bag — " + product.name + (opt ? " (" + opt.label + ")" : "") + ".";
          confirm.classList.add("is-visible");
          clearTimeout(confirm._hideTimer);
          confirm._hideTimer = setTimeout(function () { confirm.classList.remove("is-visible"); }, 4500);
        }
      });
    }

    initWishlist(product.id);

    /* Related products */
    var relatedGrid = $("[data-pd-related-grid]");
    if (relatedGrid) {
      var related = data.products.filter(function (p) {
        return p.id !== product.id && p.category === product.category;
      });
      if (related.length < 4) {
        data.products.forEach(function (p) {
          if (p.id !== product.id && related.indexOf(p) === -1 && related.length < 4) related.push(p);
        });
      }
      relatedGrid.innerHTML = related.slice(0, 4).map(buildRelatedCard).join("");
    }
  }

  /* ---------------------------------------------------------------
     Boot
     --------------------------------------------------------------- */
  function boot() {
    safe(initYear, "initYear");
    safe(initNavScroll, "initNavScroll");
    safe(initMobileMenu, "initMobileMenu");
    safe(initReveals, "initReveals");
    safe(initCountUp, "initCountUp");
    safe(refreshCartBadge, "refreshCartBadge");
    safe(initGalleryFilter, "initGalleryFilter");
    safe(initAccordion, "initAccordion");
    safe(initLightbox, "initLightbox");
    safe(initQtyStepper, "initQtyStepper");
    safe(initProductDetail, "initProductDetail");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (e) {}
    }

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
