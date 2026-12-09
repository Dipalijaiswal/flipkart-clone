// Get the parts of the page that JavaScript will update.
const searchInput = document.querySelector("#search-input");
const searchForm = document.querySelector("#search-form");
const productCards = document.querySelectorAll(".product-card");
const productSections = document.querySelectorAll(".product-section");
const cartDrawer = document.querySelector("#cart-drawer");
const cartItemsElement = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const checkoutButton = document.querySelector("#checkout-button");
const toast = document.querySelector("#toast");

// Each item in the cart has an id, name, price and quantity.
let cart = [];
let toastTimer;

function filterProducts() {
  const searchText = searchInput.value.toLowerCase().trim();
  const selectedCategory = document.querySelector(
    '.category-nav a[aria-pressed="true"]'
  ).dataset.categoryFilter;

  let visibleCount = 0;

  productCards.forEach((card) => {
    const productWords = `${card.dataset.name} ${card.dataset.category} ${card.textContent}`.toLowerCase();
    const categories = card.dataset.category.toLowerCase().split(" ");
    const categoryMatches = selectedCategory === "all" ||
      categories.includes(selectedCategory) ||
      (selectedCategory === "home" && categories.includes("furniture")) ||
      (selectedCategory === "electronics" && categories.includes("audio"));
    const searchMatches = productWords.includes(searchText);

    card.hidden = !categoryMatches || !searchMatches;
    if (!card.hidden) visibleCount += 1;
  });

  productSections.forEach((section) => {
    section.hidden = section.querySelector(".product-card:not([hidden])") === null;
  });

  document.querySelector("#results-count").textContent =
    `Showing ${visibleCount} ${visibleCount === 1 ? "product" : "products"}`;

  document.querySelector("#search-feedback").textContent =
    visibleCount === 0 ? "No products found. Try another search or category." : "";
}

function sortProducts() {
  const sortBy = document.querySelector("#sort-products").value;

  document.querySelectorAll(".product-grid").forEach((grid) => {
    const cards = Array.from(grid.children);

    cards.sort((first, second) => {
      const firstPrice = Number(first.querySelector(".add-button").dataset.price);
      const secondPrice = Number(second.querySelector(".add-button").dataset.price);
      const firstName = first.querySelector("h3").textContent;
      const secondName = second.querySelector("h3").textContent;

      if (sortBy === "price-low") return firstPrice - secondPrice;
      if (sortBy === "price-high") return secondPrice - firstPrice;
      if (sortBy === "name") return firstName.localeCompare(secondName);
      return Number(first.dataset.originalOrder) - Number(second.dataset.originalOrder);
    });

    cards.forEach((card) => grid.appendChild(card));
  });
}

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function renderCart() {
  cartItemsElement.replaceChildren();

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  cartCount.textContent = itemCount;
  cartSubtotal.textContent = `₹${subtotal.toLocaleString("en-IN")}`;
  checkoutButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Your cart is empty. Add a product to get started.";
    cartItemsElement.appendChild(emptyMessage);
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <h3>${item.title}</h3>
        <p>₹${item.price.toLocaleString("en-IN")} each</p>
        <div class="quantity-controls">
          <button type="button" data-action="minus" data-id="${item.id}" aria-label="Remove one">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="plus" data-id="${item.id}" aria-label="Add one">+</button>
        </div>
      </div>
      <strong>₹${(item.price * item.quantity).toLocaleString("en-IN")}</strong>
    `;
    cartItemsElement.appendChild(row);
  });
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.querySelector("#drawer-backdrop").hidden = false;
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.querySelector("#drawer-backdrop").hidden = true;
}

// Remember the original order so the Featured option can restore it.
document.querySelectorAll(".product-grid").forEach((grid) => {
  Array.from(grid.children).forEach((card, index) => {
    card.dataset.originalOrder = index;
  });
});

searchInput.addEventListener("input", filterProducts);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  filterProducts();
  document.querySelector(".product-section:not([hidden])")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

document.querySelector("#sort-products").addEventListener("change", () => {
  sortProducts();
});

document.querySelectorAll(".category-nav [data-category-filter]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelectorAll(".category-nav [data-category-filter]").forEach((categoryLink) => {
      categoryLink.setAttribute("aria-pressed", "false");
    });
    link.setAttribute("aria-pressed", "true");
    searchInput.value = "";
    filterProducts();
    document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const productId = button.dataset.product;
    const cartItem = cart.find((item) => item.id === productId);

    if (cartItem) {
      cartItem.quantity += 1;
    } else {
      cart.push({
        id: productId,
        title: button.dataset.title,
        price: Number(button.dataset.price),
        quantity: 1
      });
    }

    renderCart();
    showMessage(`${button.dataset.title} added to cart`);
  });
});

cartItemsElement.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const cartItem = cart.find((item) => item.id === button.dataset.id);
  if (!cartItem) return;

  if (button.dataset.action === "plus") cartItem.quantity += 1;
  if (button.dataset.action === "minus") cartItem.quantity -= 1;
  cart = cart.filter((item) => item.quantity > 0);
  renderCart();
});

document.querySelector("#cart-open").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
document.querySelector("#drawer-backdrop").addEventListener("click", closeCart);

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) return;
  alert("Demo order placed! No payment was taken.");
  cart = [];
  renderCart();
  closeCart();
});

document.querySelector("#login-button").addEventListener("click", () => {
  alert("This is a learning demo. Real login needs a secure server.");
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

sortProducts();
filterProducts();
renderCart();
