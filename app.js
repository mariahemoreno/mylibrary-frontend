const API_BASE = "https://mylibrary-api-95ol.onrender.com";
const PRODUCTS_URL = `${API_BASE}/api/v1/product`;

const statusBanner = document.getElementById("status-banner");
const productForm = document.getElementById("product-form");
const productsList = document.getElementById("products-list");
const refreshBtn = document.getElementById("refresh-btn");

function setStatus(message, type = "") {
  statusBanner.textContent = message;
  statusBanner.className = `status ${type}`.trim();
}

function renderProducts(items) {
  if (!Array.isArray(items) || items.length === 0) {
    productsList.innerHTML = "<p>No hay productos registrados todavía.</p>";
    return;
  }

  productsList.innerHTML = items
    .map((item) => {
      const id = item._id || item.id || "";
      const name = item.name || "Sin nombre";
      const price = item.price ?? "—";
      const stock = item.stock ?? "—";

      return `
        <div class="product-item">
          <div>
            <strong>${escapeHtml(String(name))}</strong>
            <div class="product-meta">Precio: ${escapeHtml(String(price))} | Stock: ${escapeHtml(String(stock))}</div>
          </div>
          <div class="actions">
            ${id ? `<button class="edit-btn" data-id="${escapeHtml(String(id))}" data-name="${escapeHtml(String(name))}" data-price="${escapeHtml(String(item.price ?? ""))}" data-stock="${escapeHtml(String(item.stock ?? ""))}">Editar</button>` : ""}
            ${id ? `<button class="delete-btn" data-id="${escapeHtml(String(id))}">Eliminar</button>` : ""}
          </div>
        </div>
      `;
    })
    .join("");
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function fetchProducts() {
  setStatus("Consultando API en Render...", "");
  try {
    const res = await fetch(PRODUCTS_URL);
    if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.data || data.products || []);
    renderProducts(list);
    setStatus("Conectado a la API en Render", "ok");
  } catch (err) {
    setStatus(`Error al conectar con la API: ${err.message}`, "error");
    productsList.innerHTML = "<p>No se pudieron cargar los productos.</p>";
  }
}

productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("name").value.trim(),
    price: Number(document.getElementById("price").value),
    stock: Number(document.getElementById("stock").value),
  };

  try {
    const res = await fetch(PRODUCTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
    productForm.reset();
    await fetchProducts();
  } catch (err) {
    setStatus(`No se pudo crear el producto: ${err.message}`, "error");
  }
});

productsList.addEventListener("click", async (e) => {
  // 1. Manejador para Eliminar
  const deleteBtn = e.target.closest(".delete-btn");
  if (deleteBtn) {
    const id = deleteBtn.dataset.id;

    try {
      const res = await fetch(`${PRODUCTS_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
      await fetchProducts();
    } catch (err) {
      setStatus(`No se pudo eliminar: ${err.message}`, "error");
    }
    return;
  }

  // 2. Manejador para Editar (precio y stock)
  const editBtn = e.target.closest(".edit-btn");
  if (editBtn) {
    const id = editBtn.dataset.id;
    const currentName = editBtn.dataset.name;
    const currentPrice = editBtn.dataset.price;
    const currentStock = editBtn.dataset.stock;

    const newPriceInput = prompt(`Nuevo precio para "${currentName}":`, currentPrice);
    if (newPriceInput === null) return;

    const newStockInput = prompt(`Nuevo stock para "${currentName}":`, currentStock);
    if (newStockInput === null) return;

    const payload = {
      name: currentName,
      price: Number(newPriceInput),
      stock: Number(newStockInput),
    };

    try {
      // Si tu backend usa PATCH en lugar de PUT, cambia method: "PUT" por method: "PATCH"
      const res = await fetch(`${PRODUCTS_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
      await fetchProducts();
    } catch (err) {
      setStatus(`No se pudo actualizar el producto: ${err.message}`, "error");
    }
  }
});

refreshBtn.addEventListener("click", fetchProducts);

fetchProducts();