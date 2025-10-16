// filepath: Js/main.js
// Delegated, robust shopping-cart implementation.
// Relies on product-box[data-id][data-price] and .add-card button in each product.
// Cart content container class: .cart-content

const cartToggle = document.querySelector("#cart-icon") || document.querySelector(".cart-toggle");
const cart = document.querySelector(".cart");
const closeCartBtn = document.querySelector("#cart-close") || document.querySelector(".cart-close");
const cartContent = document.querySelector(".cart-content");
const shopContainer = document.querySelector(".shop-contant");
const buyBtn = document.querySelector(".btn-buy");

const currencyFormatter = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

// Use Map keyed by product id to avoid duplicates
const items = new Map();

// Open / close cart
if (cartToggle) {
  cartToggle.addEventListener("click", () => {
    cart.classList.add("active");
    cart.setAttribute("aria-hidden", "false");
    // Optionally manage focus
  });
}
if (closeCartBtn) {
  closeCartBtn.addEventListener("click", () => {
    cart.classList.remove("active");
    cart.setAttribute("aria-hidden", "true");
  });
}
// Close on Esc
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cart.classList.remove("active");
    cart.setAttribute("aria-hidden", "true");
  }
});

// Delegated click for adding items
if (shopContainer) {
  shopContainer.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".add-card");
    if (!addBtn) return;
    const product = addBtn.closest(".product-box");
    if (!product) return;

    const id = product.dataset.id || product.querySelector(".product-title").textContent.trim();
    const title = product.querySelector(".product-title").textContent.trim();
    const priceAttr = product.dataset.price;
    const price = priceAttr ? parseFloat(priceAttr) : parseFloat(product.querySelector(".product-price").textContent.replace(/[^0-9.-]+/g, ""));
    const imgSrc = product.querySelector(".product-img").src;

    if (items.has(id)) {
      const it = items.get(id);
      it.quantity = (it.quantity || 1) + 1;
      items.set(id, it);
    } else {
      items.set(id, { id, title, price, imgSrc, quantity: 1 });
    }
    renderCart();
    // Optionally open cart when adding:
    cart.classList.add("active");
    cart.setAttribute("aria-hidden", "false");
  });
}

// Delegated actions inside cart (remove, quantity change)
if (cartContent) {
  // Clicks (remove button)
  cartContent.addEventListener("click", (e) => {
    const rem = e.target.closest(".cart-remove");
    if (rem) {
      const box = rem.closest(".card-box");
      if (!box) return;
      const id = box.dataset.id;
      if (id && items.has(id)) {
        items.delete(id);
        renderCart();
      }
    }
  });

  // Quantity changes (input event)
  cartContent.addEventListener("input", (e) => {
    if (e.target.matches(".cart-quantity")) {
      const input = e.target;
      let value = parseInt(input.value, 10);
      if (isNaN(value) || value < 1) value = 1;
      input.value = value;
      const box = input.closest(".card-box");
      if (!box) return;
      const id = box.dataset.id;
      if (id && items.has(id)) {
        const it = items.get(id);
        it.quantity = value;
        items.set(id, it);
        updateTotal();
      }
    }
  });
}

// Buy handler
if (buyBtn) {
  buyBtn.addEventListener("click", () => {
    if (items.size === 0) {
      alert("There is no order to place yet. Please add items first.");
      return;
    }
    // For demo: clear cart and show alert
    items.clear();
    renderCart();
    alert("Your order has been placed successfully!");
  });
}

function renderCart() {
  cartContent.innerHTML = "";
  for (const [id, item] of items) {
    cartContent.appendChild(createCartBox(item));
  }
  updateTotal();
}

function createCartBox({ id, title, price, imgSrc, quantity }) {
  const container = document.createElement("div");
  container.className = "card-box";
  container.dataset.id = id;

  const img = document.createElement("img");
  img.className = "cart-img";
  img.src = imgSrc;
  img.alt = title;

  const detail = document.createElement("div");
  detail.className = "detail-box";

  const titleEl = document.createElement("div");
  titleEl.className = "cart-product-title";
  titleEl.textContent = title;

  const priceEl = document.createElement("div");
  priceEl.className = "cart-price";
  priceEl.textContent = currencyFormatter.format(price);

  const qty = document.createElement("input");
  qty.type = "number";
  qty.value = quantity || 1;
  qty.className = "cart-quantity";
  qty.min = "1";

  detail.appendChild(titleEl);
  detail.appendChild(priceEl);
  detail.appendChild(qty);

  const remove = document.createElement("i");
  remove.className = "bx bxs-trash-alt cart-remove";
  remove.setAttribute("role", "button");
  remove.setAttribute("aria-label", `Remove ${title} from cart`);
  remove.tabIndex = 0;

  container.appendChild(img);
  container.appendChild(detail);
  container.appendChild(remove);

  return container;
}

function updateTotal() {
  const totalEl = document.querySelector(".total-price");
  let total = 0;
  for (const item of items.values()) {
    total += (item.price || 0) * (item.quantity || 1);
  }
  totalEl.textContent = currencyFormatter.format(total);
}

// Initial render (empty)
renderCart();
