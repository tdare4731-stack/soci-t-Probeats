const PRODUCTS = {
  casque: {
    id: 'casque',
    name: 'Probeats AeroStudio',
    price: 349
  },
  bluetooth: {
    id: 'bluetooth',
    name: 'Enceinte Bluetooth Pulse 360',
    price: 229
  },
  studio: {
    id: 'studio',
    name: 'Enceinte Studio Monolith S8',
    price: 599
  }
};

/* --- PANIER --- */
function getCart() {
  return JSON.parse(localStorage.getItem('probeats_cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('probeats_cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId, qty = 1) {
  const product = PRODUCTS[productId];
  if (!product) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty });
  }
  saveCart(cart);
  showToast(`« ${product.name} » ajouté au panier.`);
}

function updateCartBadge() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = totalItems;
  });
}

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

/* --- MODALE CONNEXION / INSCRIPTION --- */
function initAuthModal() {
  const openBtns = document.querySelectorAll('[data-open-auth]');
  const modal = document.getElementById('auth-modal');
  if (!modal) return;

  const closeBtn = modal.querySelector('.modal-close');
  const tabs = modal.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('open');
    });
  });

  closeBtn?.addEventListener('click', () => modal.classList.remove('open'));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.authMode;
      if (loginForm) loginForm.style.display = mode === 'login' ? 'block' : 'none';
      if (registerForm) registerForm.style.display = mode === 'register' ? 'block' : 'none';
    });
  });

  [loginForm, registerForm].forEach(form => {
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      modal.classList.remove('open');
      showToast('Connexion enregistrée sur votre espace Probeats.');
    });
  });
}

/* --- DIAPORAMA ACCUEIL --- */
function initCarousel() {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  if (!slides.length) return;

  let current = 0;
  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn?.addEventListener('click', () => showSlide(current - 1));
  nextBtn?.addEventListener('click', () => showSlide(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));
}

/* --- PAGE COMMANDE --- */
function initCheckoutPage() {
  const listEl = document.getElementById('checkout-items');
  if (!listEl) return;

  function renderCheckout() {
    const cart = getCart();
    const totalEl = document.getElementById('checkout-total');
    if (cart.length === 0) {
      listEl.innerHTML = `<p>Votre panier est vide. <a href="produit.html" style="color:var(--color-teal);font-weight:700;">Voir les produits</a></p>`;
      if (totalEl) totalEl.textContent = '0 €';
      return;
    }

    let total = 0;
    listEl.innerHTML = cart.map((item, idx) => {
      const sub = item.price * item.qty;
      total += sub;
      return `
        <div class="cart-item-row">
          <div>
            <strong>${item.name}</strong>
            <div style="color:#555;font-size:0.95rem;">${item.price} € / unité</div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}">-</button>
            <span><strong>${item.qty}</strong></span>
            <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
          </div>
          <div><strong>${sub} €</strong></div>
        </div>
      `;
    }).join('');

    if (totalEl) totalEl.textContent = `${total} €`;

    listEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const cartData = getCart();
        if (btn.dataset.action === 'inc') cartData[idx].qty += 1;
        if (btn.dataset.action === 'dec') {
          cartData[idx].qty -= 1;
          if (cartData[idx].qty <= 0) cartData.splice(idx, 1);
        }
        saveCart(cartData);
        renderCheckout();
      });
    });
  }

  const orderForm = document.getElementById('order-form');
  orderForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (getCart().length === 0) {
      showToast('Votre panier est vide.');
      return;
    }
    localStorage.removeItem('probeats_cart');
    updateCartBadge();
    renderCheckout();
    orderForm.reset();
    showToast('Commande validée.');
  });

  renderCheckout();
}

/* --- FAQ ASSISTANCE --- */
function initFaq() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initAuthModal();
  initCarousel();
  initCheckoutPage();
  initFaq();
});