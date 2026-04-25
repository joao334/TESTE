let clientDB = { products: [], settings: {}, orders: [] };
let clientCart = [];
let clientProfile = loadClientProfile();
let currentTab = "shop";

const money = v => new Intl.NumberFormat("pt-BR", { style:"currency", currency:"BRL" }).format(Number(v)||0);
const n = v => Number(String(v ?? 0).replace(",", ".")) || 0;
const esc = v => String(v ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[m]));

const statusSteps = ["Aguardando pagamento", "Em produção", "Separação", "Saiu para entrega", "Entregue"];

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2400);
}

function loadClientProfile() {
  try {
    return JSON.parse(localStorage.getItem("huskyClientProfile")) || { name: "", phone: "", address: "" };
  } catch {
    return { name: "", phone: "", address: "" };
  }
}

function fillClientProfile() {
  document.getElementById("customerName").value = clientProfile.name || "";
  document.getElementById("customerPhone").value = clientProfile.phone || "";
  document.getElementById("customerAddress").value = clientProfile.address || "";
}

function saveClientProfile() {
  clientProfile = {
    name: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    address: document.getElementById("customerAddress").value.trim()
  };
  localStorage.setItem("huskyClientProfile", JSON.stringify(clientProfile));
  toast("Perfil salvo.");
  loadMyOrders();
}

function showClientTab(tab) {
  currentTab = tab;
  document.getElementById("clientTabShop").style.display = tab === "shop" ? "contents" : "none";
  document.getElementById("clientTabOrders").style.display = tab === "orders" ? "block" : "none";
  if (tab === "orders") loadMyOrders();
}

async function loadClientData() {
  if (window.HUSKY_CONFIG && window.HUSKY_CONFIG.mode === "static") {
    const saved = localStorage.getItem("enterpriseControlSuite");
    if (saved) {
      clientDB = JSON.parse(saved);
    }
    document.getElementById("clientStoreName").textContent = clientDB.settings?.companyName || "Husky Confeiteiro";
    document.getElementById("clientStatus").textContent = "Modo demonstração. Em seguida ligaremos o Supabase para pedidos online reais.";
    renderClient();
    loadMyOrders(false);
    return;
  }
  try {
    const res = await fetch("/api/data", { cache: "no-store" });
    if (!res.ok) throw new Error("Servidor indisponível");
    clientDB = await res.json();
    document.getElementById("clientStoreName").textContent = clientDB.settings?.companyName || "Husky Confeiteiro";
    document.getElementById("clientStatus").textContent = "Produtos atualizados.";
    renderClient();
    loadMyOrders(false);
  } catch {
    const saved = localStorage.getItem("enterpriseControlSuite");
    if (saved) {
      clientDB = JSON.parse(saved);
      document.getElementById("clientStoreName").textContent = clientDB.settings?.companyName || "Husky Confeiteiro";
      document.getElementById("clientStatus").textContent = "Modo demonstração: abra com node server.js para enviar pedidos ao painel.";
      renderClient();
      loadMyOrders(false);
    } else {
      document.getElementById("clientStatus").textContent = "Abra com node server.js para carregar os produtos.";
    }
  }
}

function productImage(product) {
  return product.image || "assets/husky-logo.svg";
}

function renderClient() {
  const products = (clientDB.products || []).filter(p => p.active !== false);
  document.getElementById("clientProducts").innerHTML = products.map(p => `
    <button class="client-product husky-product-card" onclick="addClientCart('${p.id}')">
      <img src="${esc(productImage(p))}" alt="${esc(p.name)}">
      <strong>${esc(p.name)}</strong>
      <span>${esc(p.description || p.category || "")}</span>
      <em>${money(p.price)}</em>
      <small>Adicionar ao pedido</small>
    </button>
  `).join("") || "<p>Nenhum produto disponível.</p>";

  const total = clientCart.reduce((s,i) => s + (products.find(p => p.id === i.productId)?.price || 0) * i.qty, 0);
  document.getElementById("clientCart").innerHTML = clientCart.length ? `
    ${clientCart.map(i => {
      const p = products.find(x => x.id === i.productId);
      return `<div class="cart-line">
        <div><strong>${i.qty}x ${esc(p?.name || "Produto")}</strong><p>${money((p?.price || 0) * i.qty)}</p></div>
        <div class="actions">
          <button class="mini" onclick="clientQty('${i.productId}', 1)">+</button>
          <button class="mini" onclick="clientQty('${i.productId}', -1)">-</button>
          <button class="mini danger" onclick="removeClientCart('${i.productId}')">x</button>
        </div>
      </div>`;
    }).join("")}
    <h2>Total: ${money(total)}</h2>
  ` : "<p>Seu pedido está vazio.</p>";
}

function addClientCart(productId) {
  const found = clientCart.find(i => i.productId === productId);
  found ? found.qty++ : clientCart.push({ productId, qty: 1 });
  renderClient();
}

function clientQty(productId, delta) {
  clientCart = clientCart.map(i => i.productId === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i);
  renderClient();
}

function removeClientCart(productId) {
  clientCart = clientCart.filter(i => i.productId !== productId);
  renderClient();
}

async function sendClientOrder() {
  saveClientProfile();
  if (window.HUSKY_CONFIG && window.HUSKY_CONFIG.mode === "static") {
    toast("Esta versão abre no Vercel sem erro. Para pedidos reais online, o próximo passo é ligar o Supabase.");
    return;
  }
  if (!clientCart.length) return toast("Adicione pelo menos um produto.");
  if (!clientProfile.name || !clientProfile.phone) return toast("Preencha nome e telefone no perfil.");

  const payload = {
    customerName: clientProfile.name,
    customerPhone: clientProfile.phone,
    customerAddress: clientProfile.address,
    deliveryType: document.getElementById("deliveryType").value,
    payment: document.getElementById("paymentMethod").value,
    channel: "App do cliente",
    items: clientCart
  };

  try {
    const res = await fetch("/api/client-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error("Erro ao enviar pedido");
    const response = await res.json();
    if (response.setup_required) {
      toast("Vercel está online, mas falta configurar Supabase para salvar pedidos.");
      return;
    }

    clientCart = [];
    renderClient();
    toast("Pedido enviado! Acompanhe em Meus pedidos.");
    showClientTab("orders");
    loadMyOrders();
  } catch {
    toast("Para enviar pedido ao painel, abra com node server.js.");
  }
}

async function loadMyOrders(showToast = true) {
  const phone = (document.getElementById("customerPhone")?.value || clientProfile.phone || "").replace(/\D/g, "");
  if (!phone) {
    document.getElementById("myOrders").innerHTML = "<p>Salve seu telefone no perfil para acompanhar seus pedidos.</p>";
    return;
  }

  try {
    const res = await fetch(`/api/client-orders?phone=${encodeURIComponent(phone)}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      renderMyOrders(data.orders || []);
      if (showToast) toast("Pedidos atualizados.");
      return;
    }
  } catch {}

  const fallback = (clientDB.orders || []).filter(o => String(o.customerPhone || "").replace(/\D/g, "") === phone);
  renderMyOrders(fallback);
}

function orderTotal(order) {
  return (order.items || []).reduce((sum, item) => {
    const p = (clientDB.products || []).find(x => x.id === item.productId);
    return sum + (p?.price || 0) * n(item.qty);
  }, 0);
}

function renderMyOrders(orders) {
  const box = document.getElementById("myOrders");
  if (!orders.length) {
    box.innerHTML = "<p>Nenhum pedido encontrado para esse telefone ainda.</p>";
    return;
  }

  box.innerHTML = orders.map(order => `
    <div class="client-order-card">
      <div class="card-header">
        <div>
          <h3>Pedido ${esc(order.id)}</h3>
          <p>${esc(order.createdAt || "")} • ${esc(order.payment || "Pix")} • ${money(orderTotal(order))}</p>
        </div>
        ${statusBadge(order.status)}
      </div>
      <div class="order-items-client">
        ${(order.items || []).map(item => {
          const p = (clientDB.products || []).find(x => x.id === item.productId);
          return `<span>${item.qty}x ${esc(p?.name || "Produto")}</span>`;
        }).join("")}
      </div>
      ${statusTimeline(order.status)}
      <p class="client-note">${statusMessage(order.status, order.deliveryType)}</p>
    </div>
  `).join("");
}

function statusBadge(status) {
  return `<span class="badge ${status === "Entregue" ? "good" : status === "Cancelado" ? "bad" : "gold"}">${esc(status || "Aguardando pagamento")}</span>`;
}

function statusTimeline(status) {
  const current = Math.max(0, statusSteps.indexOf(status));
  return `<div class="status-timeline">
    ${statusSteps.map((step, index) => `
      <div class="status-step ${index <= current ? "done" : ""}">
        <span>${index + 1}</span>
        <small>${esc(step)}</small>
      </div>
    `).join("")}
  </div>`;
}

function statusMessage(status, deliveryType) {
  const map = {
    "Aguardando pagamento": "Recebemos seu pedido. Assim que o pagamento for confirmado, ele segue para produção.",
    "Em produção": "Seu pedido já está sendo preparado com carinho.",
    "Separação": "Seu pedido está sendo conferido e embalado.",
    "Saiu para entrega": deliveryType === "Retirada" ? "Seu pedido está pronto para retirada." : "Seu pedido saiu para entrega.",
    "Entregue": "Pedido finalizado. Obrigado por escolher a Husky Confeiteiro!",
    "Cancelado": "Este pedido foi cancelado. Fale com a Husky para mais informações."
  };
  return map[status] || "Acompanhe por aqui as próximas atualizações do seu pedido.";
}

fillClientProfile();
loadClientData();
setInterval(loadClientData, 5000);
