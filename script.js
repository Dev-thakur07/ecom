const products = [
  {
    id: "atlas-pack",
    name: "Atlas Commuter Pack",
    category: "carry",
    price: 128,
    tag: "Carry",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "linen-tote",
    name: "Linen Market Tote",
    category: "carry",
    price: 46,
    tag: "Carry",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "task-lamp",
    name: "Arc Task Lamp",
    category: "desk",
    price: 84,
    tag: "Desk",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "desk-tray",
    name: "Walnut Desk Tray",
    category: "desk",
    price: 38,
    tag: "Desk",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "studio-headphones",
    name: "Studio Wireless Headphones",
    category: "audio",
    price: 169,
    tag: "Audio",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "mini-speaker",
    name: "Mini Dock Speaker",
    category: "audio",
    price: 92,
    tag: "Audio",
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
  },
];

const productGrid = document.querySelector("#productGrid");
const filters = document.querySelector("#filters");
const cartButton = document.querySelector("#cartButton");
const closeCart = document.querySelector("#closeCart");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutButton = document.querySelector("#checkoutButton");
const checkoutNote = document.querySelector("#checkoutNote");

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

let activeCategory = "all";
let cart = JSON.parse(localStorage.getItem("northline-cart") || "[]");

function saveCart() {
  localStorage.setItem("northline-cart", JSON.stringify(cart));
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function renderProducts() {
  const visibleProducts =
    activeCategory === "all"
      ? products
      : products.filter((product) => product.category === activeCategory);

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <div class="product-info">
            <span class="tag">${product.tag}</span>
            <div class="product-meta">
              <h3 class="product-title">${product.name}</h3>
              <span class="price">${money.format(product.price)}</span>
            </div>
            <button class="add-button" type="button" data-add="${product.id}">
              Add to cart
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  const lineCount = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);

  cartCount.textContent = lineCount;
  cartTotal.textContent = money.format(total);
  checkoutButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <h3>Your cart is empty</h3>
        <p>Add a product to start a checkout summary.</p>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart
    .map((item) => {
      const product = getProduct(item.id);
      if (!product) return "";

      return `
        <article class="cart-line">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h3>${product.name}</h3>
            <span>${money.format(product.price)}</span>
            <div class="cart-controls">
              <div class="quantity" aria-label="Quantity for ${product.name}">
                <button class="quantity-button" type="button" data-decrease="${product.id}">-</button>
                <strong>${item.quantity}</strong>
                <button class="quantity-button" type="button" data-increase="${product.id}">+</button>
              </div>
              <button class="remove-button" type="button" data-remove="${product.id}">
                Remove
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  saveCart();
  renderCart();
  openCart();
}

function updateQuantity(productId, change) {
  cart = cart
    .map((item) =>
      item.id === productId
        ? { ...item, quantity: Math.max(0, item.quantity + change) }
        : item
    )
    .filter((item) => item.quantity > 0);

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach((filter) => {
    filter.classList.toggle("active", filter === button);
  });
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");

  if (increase) updateQuantity(increase.dataset.increase, 1);
  if (decrease) updateQuantity(decrease.dataset.decrease, -1);
  if (remove) removeFromCart(remove.dataset.remove);
});

cartButton.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);

cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCartDrawer();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCartDrawer();
});

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) return;

  checkoutNote.textContent =
    "Demo checkout ready. Connect Stripe, Snipcart, or Netlify Functions for real payments.";
});

renderProducts();
renderCart();
