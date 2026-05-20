/**
 * The Pallu Stories - Interactive JS Engine
 * Handcrafted micro-interactions, scroll reveals, and high-conversion DM builders.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // --- 1. Silk Preloader ---
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.classList.add('fade-out');
      }, 800); // Gentle 800ms display for premium feeling
    });
    
    // Fallback: in case window load event already fired or is delayed
    setTimeout(() => {
      if (!preloader.classList.contains('fade-out')) {
        preloader.classList.add('fade-out');
      }
    }, 2500);
  }

  // --- 2. Header Scroll Effect ---
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- 3. Scroll-in Reveal Animations with Local File Fail-Safe ---
  const revealElements = document.querySelectorAll('.reveal');
  const staggerContainers = document.querySelectorAll('.reveal-stagger');

  // Activate element helper
  function activateElement(target) {
    target.classList.add('active');
    if (target.classList.contains('reveal-stagger')) {
      const children = target.children;
      Array.from(children).forEach((child, index) => {
        child.style.transitionDelay = `${index * 100}ms`;
        child.classList.add('active');
      });
    }
  }

  // Primary: IntersectionObserver with lower threshold for reliable mobile triggers
  const observerSupported = 'IntersectionObserver' in window;
  if (observerSupported) {
    const revealObserverOptions = {
      root: null,
      rootMargin: '0px 0px -50px 0px', // Trigger slightly before viewport entry
      threshold: 0.02
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          activateElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, revealObserverOptions);

    revealElements.forEach(el => revealObserver.observe(el));
    staggerContainers.forEach(el => revealObserver.observe(el));
  }

  // Secondary Fail-Safe: Manual bounding check on scroll for offline/local environments (file:// protocol)
  function checkRevealOnScroll() {
    const triggerBottom = window.innerHeight * 0.98; // Trigger almost instantly when entering viewport
    
    revealElements.forEach(el => {
      if (!el.classList.contains('active')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < triggerBottom && rect.bottom > 0) {
          activateElement(el);
        }
      }
    });

    staggerContainers.forEach(el => {
      if (!el.classList.contains('active')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < triggerBottom && rect.bottom > 0) {
          activateElement(el);
        }
      }
    });
  }

  // Listeners & Initial check
  window.addEventListener('scroll', checkRevealOnScroll);
  window.addEventListener('resize', checkRevealOnScroll);
  
  // Fast trigger on start to catch elements already in the fold
  setTimeout(checkRevealOnScroll, 100);
  setTimeout(checkRevealOnScroll, 600);

  // Absolute Fail-Safe: Force reveal everything after 2 seconds to make sure user never sees empty containers
  setTimeout(() => {
    revealElements.forEach(el => {
      if (!el.classList.contains('active')) activateElement(el);
    });
    staggerContainers.forEach(el => {
      if (!el.classList.contains('active')) activateElement(el);
    });
  }, 2200);

  // --- 4. Falling Flower Petals Animation ---
  const petalContainers = [
    document.getElementById('petal-container'),
    document.getElementById('final-petal-container')
  ];

  function spawnPetal(container) {
    if (!container) return;
    
    // Limit maximum petals on screen to protect mobile performance
    if (container.children.length > 8) return;

    const petal = document.createElement('div');
    petal.classList.add('petal');

    // Randomize starting position, size, rotation, and animation speed
    const size = Math.random() * 12 + 8; // 8px to 20px
    const startX = Math.random() * window.innerWidth;
    const duration = Math.random() * 6 + 6; // 6s to 12s
    const delay = Math.random() * 2;
    const opacity = Math.random() * 0.4 + 0.3; // 0.3 to 0.7

    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.3}px`;
    petal.style.left = `${startX}px`;
    petal.style.animationDuration = `${duration}s`;
    petal.style.animationDelay = `${delay}s`;
    petal.style.opacity = opacity;

    // A selection of soft blush pink & dusty rose shades for variety
    const colors = ['#FFD1DC', '#FFF0F2', '#FEEBED', '#E8A5B2'];
    petal.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    container.appendChild(petal);

    // Auto cleanup after animation ends
    setTimeout(() => {
      petal.remove();
    }, (duration + delay) * 1000);
  }

  // Set up spawning intervals
  petalContainers.forEach(container => {
    if (container) {
      // Pre-populate a few petals
      for (let i = 0; i < 4; i++) {
        spawnPetal(container);
      }
      
      setInterval(() => spawnPetal(container), 2500);
    }
  });

  // --- 5. Wishlist Heart Manager ---
  const heartButtons = document.querySelectorAll('.card-heart-btn');
  const wishlistCountEl = document.getElementById('wishlist-count');
  const wishlistToast = document.getElementById('wishlist-toast');
  const wishlistToastText = document.getElementById('wishlist-toast-text');
  let wishlistToastTimeout;

  // Initialize wishlist from LocalStorage
  let wishlist = JSON.parse(localStorage.getItem('tps_wishlist')) || [];
  
  function updateWishlistUI() {
    // Update count badge
    if (wishlistCountEl) {
      wishlistCountEl.textContent = wishlist.length;
      if (wishlist.length > 0) {
        wishlistCountEl.classList.add('active');
      } else {
        wishlistCountEl.classList.remove('active');
      }
    }

    // Update heart buttons active state
    heartButtons.forEach(btn => {
      const sareeName = btn.getAttribute('data-saree');
      if (wishlist.includes(sareeName)) {
        btn.classList.add('liked');
      } else {
        btn.classList.remove('liked');
      }
    });
  }

  function showWishlistToast(text, isLiked) {
    if (!wishlistToast) return;
    
    clearTimeout(wishlistToastTimeout);
    wishlistToastText.textContent = text;
    
    // Customize icon based on state
    const iconEl = wishlistToast.querySelector('.micro-toast-icon');
    if (iconEl) {
      iconEl.textContent = isLiked ? '🌸' : '🤍';
    }
    
    wishlistToast.classList.add('active');
    
    wishlistToastTimeout = setTimeout(() => {
      wishlistToast.classList.remove('active');
    }, 4500);
  }

  // Wire heart toggle events
  heartButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid triggering parent clicks
      
      const sareeName = btn.getAttribute('data-saree');
      const isCurrentlyLiked = wishlist.includes(sareeName);
      
      if (isCurrentlyLiked) {
        // Remove from wishlist
        wishlist = wishlist.filter(item => item !== sareeName);
        btn.classList.remove('liked');
        showWishlistToast(`Removed from your wishlist.`, false);
      } else {
        // Add to wishlist
        wishlist.push(sareeName);
        btn.classList.add('liked');
        showWishlistToast(`Added to your wishlist! 🌸 Take a screenshot and DM us to book before drops sell out!`, true);
      }
      
      localStorage.setItem('tps_wishlist', JSON.stringify(wishlist));
      updateWishlistUI();
    });
  });

  // Open wishlist view (simple message guiding them)
  const wishlistBtn = document.getElementById('wishlist-btn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      if (wishlist.length === 0) {
        showWishlistToast("Your wishlist is empty. Tap hearts on sarees to add them! 🌸", false);
      } else {
        // List items in the toast
        const listText = `Wishlist: ${wishlist.join(', ')}. Screenshot this & DM us to buy! 📸`;
        showWishlistToast(listText, true);
      }
    });
  }

  // Initial UI draw
  updateWishlistUI();


  // --- 6. Dynamic Glassmorphic Order Modal ---
  const orderModal = document.getElementById('order-modal');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalSareeName = document.getElementById('modal-saree-name');
  const modalSareePrice = document.getElementById('modal-saree-price');
  const bookingMsg = document.getElementById('booking-msg');
  const copyBox = document.getElementById('copy-box');
  const copyToast = document.getElementById('copy-toast');
  const modalWhatsapp = document.getElementById('modal-whatsapp');
  const modalInstagram = document.getElementById('modal-instagram');
  let copyToastTimeout;

  const orderTriggers = document.querySelectorAll('.dm-buy-trigger');

  function openOrderModal(name, price, imgSrc) {
    if (!orderModal) return;

    // Populate modal values
    modalSareeName.textContent = name;
    modalSareePrice.textContent = `Starting at ${price}`;
    modalImg.src = imgSrc || 'https://images.unsplash.com/photo-1610030469668-93535c17b6b3?q=80&w=600&auto=format&fit=crop';
    modalImg.alt = name;

    // Generate cute pre-filled copy text
    const customMsgText = `Hi Diksha! I visited your boutique website and fell in love with the '${name}' drape priced at ${price}. Is it available to book? 🌸✨`;
    bookingMsg.textContent = customMsgText;

    // Build WhatsApp URL
    // Format: wa.me/919999999999?text=urlencodedText
    // Using a sample boutique number, can be configured
    const whatsappNum = '919999999999'; 
    const encodedText = encodeURIComponent(customMsgText);
    modalWhatsapp.href = `https://wa.me/${whatsappNum}?text=${encodedText}`;

    // Build Instagram URL (directing to profile or direct thread)
    // Direct DM link: instagram.com/direct/inbox/ or profile deep link
    modalInstagram.href = `https://instagram.com/the.pallu.stories`;

    // Show modal
    orderModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Stop page scroll
  }

  function closeOrderModal() {
    if (!orderModal) return;
    orderModal.classList.remove('active');
    document.body.style.overflow = ''; // Resume scroll
  }

  // Bind order clicks
  orderTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const name = trigger.getAttribute('data-name') || 'Boutique Dream Saree';
      const price = trigger.getAttribute('data-price') || '₹499';
      
      // Look for sibling or relative images if data-img is empty
      let imgSrc = trigger.getAttribute('data-img');
      if (!imgSrc) {
        const card = trigger.closest('.product-card') || trigger.closest('.reel-card') || trigger.closest('.bento-card');
        if (card) {
          const img = card.querySelector('img');
          if (img) imgSrc = img.getAttribute('src');
        }
      }
      
      openOrderModal(name, price, imgSrc);
    });
  });

  // Close bindings
  if (modalClose) modalClose.addEventListener('click', closeOrderModal);
  
  if (orderModal) {
    orderModal.addEventListener('click', (e) => {
      // Close if clicking the dark overlay outside the card
      if (e.target === orderModal) {
        closeOrderModal();
      }
    });
  }

  // Clipboard copy action inside modal
  if (copyBox && bookingMsg) {
    copyBox.addEventListener('click', () => {
      const textToCopy = bookingMsg.textContent;
      
      navigator.clipboard.writeText(textToCopy).then(() => {
        // Show success animation
        clearTimeout(copyToastTimeout);
        copyToast.classList.add('active');
        
        copyToastTimeout = setTimeout(() => {
          copyToast.classList.remove('active');
        }, 1500);
      }).catch(err => {
        console.error('Could not copy text: ', err);
      });
    });
  }

  // --- 7. Smooth Navigation Highlights ---
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
  
});
