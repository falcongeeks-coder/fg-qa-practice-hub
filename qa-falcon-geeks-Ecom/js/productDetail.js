// Shared storage keys — must match js/fgEcom.js so cart and login state
// carry over seamlessly between the store page and a product opened in a
// new tab.
const CART_STORAGE_KEY = "fg_cart_v1";
const USER_STORAGE_KEY = "fg_user_v1";

const toast = document.getElementById("toast");

function formatPrice(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    /* storage unavailable */
  }
}

function getUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

// Same algorithm as js/fgEcom.js's generateProductImage — kept standalone
// here (this page doesn't load fgEcom.js) so a product's placeholder image
// looks identical whether it's rendered on the store grid or this page.
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function generateProductImage(name, icon) {
  const h = hashString(name);
  const hue1 = h % 360;
  const hue2 = (hue1 + 42) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="hsl(${hue1} 70% 89%)" />
        <stop offset="100%" stop-color="hsl(${hue2} 62% 78%)" />
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#g)" />
    <text x="200" y="215" font-size="150" text-anchor="middle" dominant-baseline="middle">${icon}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function updateCartCountBadge() {
  const countEl = document.getElementById("pdCartCount");
  if (!countEl) return;
  const cart = loadCart();
  countEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderAccountChip() {
  const label = document.getElementById("pdAccountLabel");
  const loginNote = document.getElementById("pdLoginNote");
  if (!label) return;
  const user = getUser();
  if (user) {
    label.textContent = user.name || "Account";
    if (loginNote) loginNote.style.display = "none";
  } else {
    label.textContent = "Log In";
    if (loginNote) loginNote.style.display = "block";
  }
}

// ---- Read product details passed in via the URL ----
const params = new URLSearchParams(window.location.search);
const product = {
  id: params.get("id") || "product-" + Date.now(),
  name: params.get("name") || "Product",
  price: Number(params.get("price") || 0),
  category: params.get("category") || "",
  desc: params.get("desc") || "No description available for this product yet.",
  rating: params.get("rating") || "",
  badge: params.get("badge") || "",
  icon: params.get("icon") || "🛍️",
};

document.title = `${product.name} — Falcon Geeks Store`;

const pdName = document.getElementById("pdName");
const pdBreadcrumbCurrent = document.getElementById("pdBreadcrumbCurrent");
const pdCategory = document.getElementById("pdCategory");
const pdPrice = document.getElementById("pdPrice");
const pdDesc = document.getElementById("pdDesc");
const pdRating = document.getElementById("pdRating");
const pdBadge = document.getElementById("pdBadge");
const pdImage = document.getElementById("pdImage");
const pdQtyInput = document.getElementById("pdQtyInput");
const pdQtyMinus = document.getElementById("pdQtyMinus");
const pdQtyPlus = document.getElementById("pdQtyPlus");
const pdAddToCartBtn = document.getElementById("pdAddToCartBtn");
const pdBuyNowBtn = document.getElementById("pdBuyNowBtn");

if (pdName) pdName.textContent = product.name;
if (pdBreadcrumbCurrent) pdBreadcrumbCurrent.textContent = product.name;
if (pdCategory) pdCategory.textContent = product.category || "Falcon Geeks Store";
if (pdPrice) pdPrice.textContent = formatPrice(product.price);
if (pdDesc) pdDesc.textContent = product.desc;
if (pdRating && product.rating) pdRating.innerHTML = `<span>${product.rating}</span>`;
if (pdBadge && product.badge) {
  pdBadge.textContent = product.badge;
  pdBadge.style.display = "inline-flex";
}
if (pdImage) {
  pdImage.src = generateProductImage(product.name, product.icon);
  pdImage.alt = product.name;
}

renderAccountChip();
updateCartCountBadge();

// ---- Quantity controls ----
function getQty() {
  const value = Math.max(1, Math.min(20, Number(pdQtyInput?.value) || 1));
  if (pdQtyInput) pdQtyInput.value = value;
  return value;
}

pdQtyMinus?.addEventListener("click", () => {
  if (!pdQtyInput) return;
  pdQtyInput.value = Math.max(1, Number(pdQtyInput.value || 1) - 1);
});

pdQtyPlus?.addEventListener("click", () => {
  if (!pdQtyInput) return;
  pdQtyInput.value = Math.min(20, Number(pdQtyInput.value || 1) + 1);
});

pdQtyInput?.addEventListener("change", getQty);

// ---- Add to cart / Buy now ----
function addProductToCart(qty) {
  const cart = loadCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty });
  }
  saveCart(cart);
  updateCartCountBadge();
  return cart;
}

pdAddToCartBtn?.addEventListener("click", () => {
  const qty = getQty();
  addProductToCart(qty);
  pdAddToCartBtn.classList.add("added");
  const originalText = pdAddToCartBtn.textContent;
  pdAddToCartBtn.textContent = "Added";
  setTimeout(() => {
    pdAddToCartBtn.classList.remove("added");
    pdAddToCartBtn.textContent = originalText;
  }, 1300);
  showToast(`${product.name} added to cart`);
});

pdBuyNowBtn?.addEventListener("click", () => {
  const qty = getQty();
  addProductToCart(qty);
  showToast("Redirecting to checkout…");
  setTimeout(() => {
    window.location.href = "./index.html?checkout=1";
  }, 350);
});