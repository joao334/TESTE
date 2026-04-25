
const STORAGE_KEY = "enterpriseControlSuite";
let SERVER_MODE = false;
let active = "dashboard";
let cart = [];
let reportFilters = { from: "", to: "" };
let knownOrderIds = new Set();
let firstRealtimeSync = true;
let orderSoundEnabled = localStorage.getItem("orderSoundEnabled") !== "false";
let audioCtx = null;

const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);
const money = v => new Intl.NumberFormat("pt-BR", { style:"currency", currency:"BRL" }).format(Number(v)||0);
const n = v => Number(String(v ?? 0).replace(",", ".")) || 0;

const modules = [
  ["dashboard","🏛️","Dashboard Executivo"],["pos","🧾","Caixa / PDV"],["orders","📦","Pedidos"],["products","🏷️","Produtos & Serviços"],
  ["inventory","🏬","Estoque"],["pricing","💎","Precificação"],["finance","🏦","Financeiro"],["clients","👥","CRM Clientes"],
  ["suppliers","🚚","Fornecedores"],["purchases","🛍️","Compras"],["marketing","📣","Marketing"],["instagram","📱","Instagram & Posts"],
  ["team","🧑‍💼","Equipe / RH"],["tasks","✅","Projetos & Tarefas"],["reports","📊","Relatórios BI"],["settings","⚙️","Configurações"]
];

const defaultDB = {"settings": {"companyName": "Husky Confeiteiro", "document": "CNPJ/MEI a definir", "whatsapp": "5511999999999", "taxRate": 6, "cardFee": 2.99, "marketplaceFee": 26.2, "desiredMargin": 45, "monthlyGoal": 3000, "theme": "husky"}, "products": [{"id": "p1", "name": "Lambe Lambe Brigadeiro", "sku": "HUSKY-BRI-250", "category": "Bolo de pote 250ml", "price": 18, "cost": 7.5, "stock": 12, "minStock": 4, "active": true, "channel": "WhatsApp / iFood", "description": "Bolo de chocolate com camadas cremosas de brigadeiro.", "image": "assets/bolo-brigadeiro.svg"}, {"id": "p2", "name": "Abana Rabo", "sku": "HUSKY-MAR-250", "category": "Bolo de pote 250ml", "price": 18, "cost": 7.8, "stock": 10, "minStock": 4, "active": true, "channel": "WhatsApp / iFood", "description": "Bolo de chocolate com maracujá: doce, ácido e perfeito.", "image": "assets/bolo-maracuja.svg"}, {"id": "p3", "name": "Uivo de Prestígio", "sku": "HUSKY-PRE-250", "category": "Bolo de pote 250ml", "price": 18, "cost": 7.7, "stock": 8, "minStock": 4, "active": true, "channel": "WhatsApp / iFood", "description": "Chocolate com coco cremoso em camadas marcantes.", "image": "assets/bolo-prestigio.svg"}, {"id": "p4", "name": "Pata Crocante", "sku": "HUSKY-ORE-250", "category": "Bolo de pote 250ml", "price": 18, "cost": 8.1, "stock": 9, "minStock": 4, "active": true, "channel": "WhatsApp / iFood", "description": "Creme de leite ninho com Oreo crocante.", "image": "assets/bolo-oreo.svg"}], "clients": [{"id": "c1", "name": "Cliente Exemplo", "phone": "11999999999", "email": "", "segment": "Novo", "status": "Ativo", "totalSpent": 36, "notes": "Gosta de bolos de pote 250ml."}], "suppliers": [{"id": "f1", "name": "Mercado / Atacadista", "contact": "Compras", "phone": "", "category": "Ingredientes", "rating": 5, "notes": "Leite condensado, creme de leite, farinha, açúcar e chocolate."}, {"id": "f2", "name": "Fornecedor de Embalagens", "contact": "Embalagens", "phone": "", "category": "Embalagens", "rating": 4, "notes": "Potes 250ml, colheres, sacos kraft e etiquetas."}], "orders": [{"id": "o1", "clientId": "c1", "customerName": "Cliente Exemplo", "customerPhone": "11999999999", "customerAddress": "Retirada", "deliveryType": "Retirada", "status": "Aguardando pagamento", "channel": "App do cliente", "payment": "Pix", "items": [{"productId": "p2", "qty": 1}, {"productId": "p4", "qty": 1}], "createdAt": "2026-04-25", "dueDate": "2026-04-25"}], "sales": [{"id": "s1", "productId": "p2", "qty": 2, "channel": "WhatsApp", "payment": "Pix", "total": 36, "createdAt": "2026-04-25"}, {"id": "s2", "productId": "p1", "qty": 1, "channel": "iFood", "payment": "Online", "total": 18, "createdAt": "2026-04-25"}], "expenses": [{"id": "e1", "category": "Embalagem", "description": "Potes 250ml, colheres e saco kraft", "value": 91.72, "createdAt": "2026-04-25"}, {"id": "e2", "category": "Ingredientes", "description": "Compra base de ingredientes", "value": 120, "createdAt": "2026-04-25"}], "purchases": [{"id": "pc1", "supplierId": "f1", "description": "Ingredientes para produção da semana", "value": 120, "status": "Recebido", "createdAt": "2026-04-25"}, {"id": "pc2", "supplierId": "f2", "description": "Potes, colheres e sacos kraft", "value": 91.72, "status": "Recebido", "createdAt": "2026-04-25"}], "campaigns": [{"id": "m1", "name": "Lançamento Abana Rabo", "channel": "Instagram", "budget": 60, "leads": 28, "sales": 8, "status": "Ativa", "start": "2026-04-25", "objective": "Gerar desejo e pedidos para o sabor chocolate com maracujá."}, {"id": "m2", "name": "Cardápio iFood", "channel": "iFood", "budget": 0, "leads": 18, "sales": 5, "status": "Planejada", "start": "2026-04-25", "objective": "Organizar cardápio e aumentar conversão."}], "posts": [{"id": "ig1", "title": "Surpresa Abana Rabo", "platform": "Instagram", "format": "Reels", "status": "Planejado", "date": "2026-04-25", "caption": "SURPRESA! O segredo que a Husky guardou finalmente saiu do forno: Abana Rabo, chocolate com maracujá por R$18.", "goal": "Vendas"}, {"id": "ig2", "title": "Bastidores da produção", "platform": "Stories", "format": "Vídeo curto", "status": "Rascunho", "date": "2026-04-25", "caption": "Por trás de cada potinho existe carinho, cuidado e muito sabor.", "goal": "Relacionamento"}], "employees": [{"id": "rh1", "name": "Produção", "role": "Confeitaria", "department": "Operações", "salary": 0, "status": "Ativo", "performance": 95}, {"id": "rh2", "name": "Atendimento", "role": "Pedidos e clientes", "department": "Comercial", "salary": 0, "status": "Ativo", "performance": 90}], "tasks": [{"id": "t1", "title": "Atualizar cardápio com os 4 sabores", "owner": "Marketing", "priority": "Alta", "status": "Em andamento", "dueDate": "2026-04-25"}, {"id": "t2", "title": "Conferir estoque de embalagens", "owner": "Operações", "priority": "Média", "status": "Pendente", "dueDate": "2026-04-25"}], "cashMovements": [{"id": "cx1", "type": "Entrada", "description": "Venda WhatsApp", "value": 36, "method": "Pix", "createdAt": "2026-04-25"}, {"id": "cx2", "type": "Saída", "description": "Compra de embalagens", "value": 91.72, "method": "Débito", "createdAt": "2026-04-25"}], "users": [{"id": "u1", "name": "Administrador Husky", "email": "admin@husky.com", "password": "husky123", "role": "Administrador", "active": true}, {"id": "u2", "name": "Administrador", "email": "admin@empresa.com", "password": "admin123", "role": "Administrador", "active": true}]};

let db = load();

function load(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultDB); } catch { return structuredClone(defaultDB); } }
async function syncFromServer(){
  if (window.HUSKY_CONFIG && window.HUSKY_CONFIG.mode === "static") return;
  if(!location.protocol.startsWith("http")) return;
  try {
    const res = await fetch("/api/data", { cache:"no-store" });
    if(!res.ok) return;
    const serverData = await res.json();
    if(serverData && serverData.settings && serverData.products){
      detectNewOrders(serverData);
      db = serverData;
      SERVER_MODE = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      document.getElementById("systemStatus").textContent = "Node + JSON";
      applyTheme();
      updateSoundButton();
      render();
    }
  } catch { SERVER_MODE = false; }
}
function save(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  if(SERVER_MODE) fetch("/api/data", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(db) }).catch(()=>{});
  render();
}
function esc(v){ return String(v ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[m])); }
function product(id){ return db.products.find(p => p.id === id); }
function client(id){ return db.clients.find(c => c.id === id); }
function supplier(id){ return db.suppliers.find(f => f.id === id); }
function orderTotal(o){ return o.items.reduce((s,i)=>s+(product(i.productId)?.price||0)*n(i.qty),0); }
function grossRevenue(){ return db.sales.reduce((s,x)=>s+n(x.total),0); }
function expensesTotal(){ return db.expenses.reduce((s,x)=>s+n(x.value),0); }
function purchasesTotal(){ return db.purchases.reduce((s,x)=>s+n(x.value),0); }
function profit(){ return grossRevenue() - expensesTotal() - purchasesTotal(); }
function toast(message){ const el=document.getElementById("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }



function applyTheme(theme) {
  const chosen = theme || localStorage.getItem("enterpriseTheme") || db.settings?.theme || "husky";
  document.body.setAttribute("data-theme", chosen);
  localStorage.setItem("enterpriseTheme", chosen);
  if (db.settings) db.settings.theme = chosen;
}

function setTheme(theme) {
  applyTheme(theme);
  save();
  toast("Tema de cores aplicado.");
}

function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch {}
}

function playNewOrderSound() {
  if (!orderSoundEnabled) return;
  try {
    unlockAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const notes = [660, 880, 1175];

    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + index * 0.12);

      gain.gain.setValueAtTime(0.0001, now + index * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.16, now + index * 0.12 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.12 + 0.22);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + index * 0.12);
      osc.stop(now + index * 0.12 + 0.24);
    });
  } catch {}
}

function toggleOrderSound() {
  orderSoundEnabled = !orderSoundEnabled;
  localStorage.setItem("orderSoundEnabled", String(orderSoundEnabled));
  updateSoundButton();
  unlockAudio();
  if (orderSoundEnabled) playNewOrderSound();
  toast(orderSoundEnabled ? "Som de novos pedidos ativado." : "Som de novos pedidos desativado.");
}

function updateSoundButton() {
  const btn = document.getElementById("soundToggle");
  if (btn) btn.textContent = orderSoundEnabled ? "Som: ligado" : "Som: desligado";
  const btn2 = document.getElementById("soundToggleSettings");
  if (btn2) btn2.textContent = orderSoundEnabled ? "Som de pedido: ligado" : "Som de pedido: desligado";
}

function detectNewOrders(serverData) {
  const incoming = new Set((serverData.orders || []).map(o => o.id));
  const newOrders = (serverData.orders || []).filter(o => !knownOrderIds.has(o.id));

  if (firstRealtimeSync) {
    knownOrderIds = incoming;
    firstRealtimeSync = false;
    return;
  }

  if (newOrders.length) {
    knownOrderIds = incoming;
    playNewOrderSound();
    toast(`${newOrders.length} novo(s) pedido(s) recebido(s).`);
    setTimeout(() => {
      const content = document.getElementById("content");
      if (content) {
        content.classList.add("new-order-pulse");
        setTimeout(() => content.classList.remove("new-order-pulse"), 1200);
      }
    }, 50);
  } else {
    knownOrderIds = incoming;
  }
}

function isAuthenticated() {
  return sessionStorage.getItem("enterpriseAuth") === "true";
}

function updateAuthView() {
  const loginPage = document.getElementById("loginPage");
  const adminApp = document.getElementById("adminApp");
  if (!loginPage || !adminApp) return;

  if (isAuthenticated()) {
    loginPage.style.display = "none";
    adminApp.style.display = "grid";
  } else {
    loginPage.style.display = "grid";
    adminApp.style.display = "none";
  }
}

function login(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const users = db.users || [{ email: "admin@husky.com", password: "husky123", active: true }];
  const found = users.find(u => u.email === email && u.password === password && u.active !== false);
  const error = document.getElementById("loginError");

  if (!found) {
    if (error) error.classList.add("show");
    return;
  }

  sessionStorage.setItem("enterpriseAuth", "true");
  sessionStorage.setItem("enterpriseUser", found.name || found.email);
  if (error) error.classList.remove("show");
  updateAuthView();
  unlockAudio();
  updateSoundButton();
  applyTheme();
  toast("Login realizado com sucesso.");
}

function logout() {
  sessionStorage.removeItem("enterpriseAuth");
  sessionStorage.removeItem("enterpriseUser");
  updateAuthView();
}

function renderNav(){ document.getElementById("nav").innerHTML = modules.map(([key,icon,label]) => `<button class="nav-btn ${active===key?"active":""}" onclick="go('${key}')"><span>${icon}</span><span>${label}</span></button>`).join(""); }
function go(key){ active = key; render(); }
function setTitle(){ const found = modules.find(m => m[0] === active); document.getElementById("pageTitle").textContent = found ? found[2] : "Sistema"; }
function render(){ renderNav(); setTitle(); const map={dashboard:viewDashboard,pos:viewPOS,orders:viewOrders,products:viewProducts,inventory:viewInventory,pricing:viewPricing,finance:viewFinance,clients:viewClients,suppliers:viewSuppliers,purchases:viewPurchases,marketing:viewMarketing,instagram:viewInstagram,team:viewTeam,tasks:viewTasks,reports:viewReports,settings:viewSettings}; document.getElementById("content").innerHTML=(map[active]||viewDashboard)(); }

function kpi(label,value,note){ return `<div class="kpi"><small>${label}</small><strong>${value}</strong><span>${note}</span></div>`; }
function badge(text){ const t=String(text||""); let cls=""; if(["Ativo","Recebido","Entregue","Pago","Concluído"].includes(t)) cls="good"; if(["Pendente","A caminho","Aguardando pagamento","Planejada","Média"].includes(t)) cls="warn"; if(["Cancelado","Atrasado","Baixa"].includes(t)) cls="bad"; if(["VIP","Premium","Alta"].includes(t)) cls="gold"; return `<span class="badge ${cls}">${esc(t)}</span>`; }
function table(headers, rows){ return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
function field(label,id,type="text",value=""){ return `<div class="field"><label>${label}</label><input id="${id}" type="${type}" value="${esc(value)}"></div>`; }
function textarea(label,id,value=""){ return `<div class="field full"><label>${label}</label><textarea id="${id}">${esc(value)}</textarea></div>`; }
function select(label,id,options,value=""){ return `<div class="field"><label>${label}</label><select id="${id}">${options.map(o=>`<option ${o===value?"selected":""}>${esc(o)}</option>`).join("")}</select></div>`; }
function item(icon,title,desc,action=""){ return `<div class="item"><div class="icon">${icon}</div><div><h3>${title}</h3><p>${desc}</p>${action?`<div class="actions" style="margin-top:10px">${action}</div>`:""}</div></div>`; }
function groupTotal(arr,key,valueKey){ const map={}; arr.forEach(x=>map[x[key]||"Outros"]=(map[x[key]||"Outros"]||0)+n(x[valueKey])); return Object.entries(map).map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value); }
function barChart(rows){ const max=Math.max(1,...rows.map(r=>r.value)); return `<div class="chart">${rows.map(r=>`<div class="bar"><strong>${esc(r.label)}</strong><div class="bar-track"><div class="bar-fill" style="width:${Math.max(4,r.value/max*100)}%"></div></div><span>${money(r.value)}</span></div>`).join("") || `<p>Nenhum dado ainda.</p>`}</div>`; }

function viewDashboard(){
  const lowStock=db.products.filter(p=>n(p.stock)<=n(p.minStock)); const openOrders=db.orders.filter(o=>!["Entregue","Cancelado"].includes(o.status)).length;
  const conversion=db.campaigns.reduce((s,c)=>s+n(c.sales),0)/Math.max(1,db.campaigns.reduce((s,c)=>s+n(c.leads),0))*100;
  return `<section class="hero"><h2>Um centro de comando completo para a Husky Confeiteiro vender mais, controlar custos e encantar clientes.</h2><p>Controle pedidos, bolos, estoque, precificação, iFood, WhatsApp, Instagram, caixa e relatórios em uma visão elegante.</p></section>
  <section class="grid cols4">${kpi("Receita bruta",money(grossRevenue()),"Vendas registradas")}${kpi("Lucro estimado",money(profit()),"Receita - despesas - compras")}${kpi("Pedidos abertos",openOrders,"Demandas em andamento")}${kpi("Conversão marketing",conversion.toFixed(1)+"%","Vendas por lead")}</section>
  <section class="grid cols2"><div class="card"><div class="card-header"><div><h2>Radar executivo</h2><p>Alertas importantes para decisão rápida.</p></div></div><div class="list">
  ${item("🏬","Estoque crítico",`${lowStock.length} item(ns) abaixo do mínimo.`,`<button class="mini" onclick="go('inventory')">Ver estoque</button>`)}
  ${item("📣","Campanhas ativas",`${db.campaigns.filter(c=>c.status==="Ativa").length} campanha(s) rodando.`,`<button class="mini" onclick="go('marketing')">Abrir marketing</button>`)}
  ${item("✅","Tarefas pendentes",`${db.tasks.filter(t=>t.status!=="Concluído").length} tarefa(s) em aberto.`,`<button class="mini" onclick="go('tasks')">Ver tarefas</button>`)}
  ${item("📱","Conteúdo planejado",`${db.posts.filter(p=>p.status!=="Publicado").length} post(s) no calendário.`,`<button class="mini" onclick="go('instagram')">Abrir posts</button>`)}</div></div>
  <div class="card"><div class="card-header"><div><h2>Performance por canal</h2><p>Distribuição simples das vendas cadastradas.</p></div></div>${barChart(groupTotal(db.sales,"channel","total"))}</div></section>
  <section class="grid cols3">${miniModule("🧾","Caixa / PDV","Venda rápida com carrinho, baixa no estoque e comprovante.","pos")}${miniModule("📱","Instagram & Posts","Planejamento de calendário, legenda, objetivo e status.","instagram")}${miniModule("📊","Relatórios BI","Leitura por produto, canal, cliente, campanha e financeiro.","reports")}</section>`;
}
function miniModule(icon,title,desc,target){ return `<div class="card">${item(icon,title,desc,`<button class="btn ghost" onclick="go('${target}')">Acessar</button>`)}</div>`; }

function viewPOS(){
  const total=cart.reduce((s,i)=>s+(product(i.productId)?.price||0)*i.qty,0);
  return `<section class="pos-layout"><div class="card"><div class="card-header"><div><h2>Caixa / PDV</h2><p>Venda rápida, carrinho, pagamento e baixa automática de estoque.</p></div></div><div class="product-grid">${db.products.filter(p=>p.active).map(p=>`<button class="product-tile" onclick="addToCart('${p.id}')"><strong>${esc(p.name)}</strong><span>SKU ${esc(p.sku)} • Estoque ${p.stock}</span><em>${money(p.price)}</em></button>`).join("")}</div></div>
  <div class="card"><div class="card-header"><div><h2>Carrinho</h2><p>Finalize a venda no caixa.</p></div></div>${cart.length?cart.map(i=>{const p=product(i.productId);return `<div class="cart-line"><div><strong>${i.qty}x ${esc(p?.name)}</strong><p>${money((p?.price||0)*i.qty)}</p></div><div class="actions"><button class="mini" onclick="cartQty('${i.productId}',1)">+</button><button class="mini" onclick="cartQty('${i.productId}',-1)">-</button><button class="mini danger" onclick="removeCart('${i.productId}')">x</button></div></div>`}).join(""):`<p>Nenhum item no carrinho.</p>`}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><h2>Total: ${money(total)}</h2><div class="form" style="margin:12px 0">${select("Pagamento","posPayment",["Pix","Crédito","Débito","Dinheiro","Boleto","Transferência"])}${select("Canal","posChannel",["Loja","Instagram","WhatsApp","B2B","Site","Marketplace"])}${field("Cliente / Observação","posClient","text","Consumidor final")}</div><div class="actions"><button class="btn" onclick="finishSale()">Finalizar venda</button><button class="btn ghost" onclick="clearCart()">Limpar</button></div></div></section>
  <section class="card"><div class="card-header"><div><h2>Últimas vendas</h2><p>Histórico imediato do caixa.</p></div></div>${table(["Data","Produto","Qtd","Canal","Pagamento","Total"],db.sales.slice(0,8).map(s=>[s.createdAt,esc(product(s.productId)?.name||"Venda múltipla"),s.qty,esc(s.channel),esc(s.payment),money(s.total)]))}</section>`;
}
function addToCart(id){ const found=cart.find(i=>i.productId===id); found?found.qty++:cart.push({productId:id,qty:1}); render(); }
function cartQty(id,delta){ cart=cart.map(i=>i.productId===id?{...i,qty:Math.max(1,i.qty+delta)}:i); render(); }
function removeCart(id){ cart=cart.filter(i=>i.productId!==id); render(); }
function clearCart(){ cart=[]; render(); }
function finishSale(){ if(!cart.length) return toast("Adicione produtos ao carrinho."); const payment=document.getElementById("posPayment").value, channel=document.getElementById("posChannel").value; const total=cart.reduce((s,i)=>s+(product(i.productId)?.price||0)*i.qty,0); cart.forEach(i=>{const p=product(i.productId); if(p)p.stock=Math.max(0,n(p.stock)-n(i.qty));}); db.sales.unshift({id:uid(),productId:cart[0].productId,qty:cart.reduce((s,i)=>s+n(i.qty),0),channel,payment,total,createdAt:today()}); db.cashMovements.unshift({id:uid(),type:"Entrada",description:"Venda PDV",value:total,method:payment,createdAt:today()}); cart=[]; save(); toast("Venda finalizada com sucesso."); }

function viewOrders(){
  const statuses=["Aguardando pagamento","Em produção","Separação","Saiu para entrega","Entregue","Cancelado"];
  return `<section class="grid cols3">${statuses.map(status=>`<div class="card"><h3>${status}</h3><div class="list">${db.orders.filter(o=>o.status===status).map(o=>item("📦",`${esc(client(o.clientId)?.name||"Cliente")}`,`${o.items.length} item(ns) • ${money(orderTotal(o))} • ${o.channel}${o.customerName ? " • " + esc(o.customerName) : ""}`,`<select onchange="changeOrderStatus('${o.id}',this.value)">${statuses.map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select><button class="mini danger" onclick="deleteItem('orders','${o.id}')">Excluir</button>`)).join("")||`<p>Nenhum pedido.</p>`}</div></div>`).join("")}</section><section class="card"><div class="card-header"><div><h2>Novo pedido</h2><p>Crie pedidos corporativos, online ou manuais.</p></div></div><div class="form">${select("Cliente","ordClient",db.clients.map(c=>c.name))}${select("Produto","ordProduct",db.products.map(p=>p.name))}${field("Quantidade","ordQty","number",1)}${select("Canal","ordChannel",["Instagram","WhatsApp","Site","Loja","B2B","Marketplace"])}${select("Pagamento","ordPayment",["Pix","Crédito","Débito","Boleto","Transferência"])}${select("Status","ordStatus",statuses)}</div><button class="btn" style="margin-top:12px" onclick="addOrder()">Criar pedido</button></section>`;
}
function addOrder(){ const c=db.clients.find(x=>x.name===document.getElementById("ordClient").value); const p=db.products.find(x=>x.name===document.getElementById("ordProduct").value); db.orders.unshift({id:uid(),clientId:c?.id||"",status:document.getElementById("ordStatus").value,channel:document.getElementById("ordChannel").value,payment:document.getElementById("ordPayment").value,items:[{productId:p?.id||"",qty:n(document.getElementById("ordQty").value)}],createdAt:today(),dueDate:today()}); save(); toast("Pedido criado."); }
function changeOrderStatus(id,status){ const o=db.orders.find(x=>x.id===id); if(o)o.status=status; save(); }

function viewProducts(){
  return `<section class="card"><div class="card-header"><div><h2>Produtos & Serviços</h2><p>Catálogo comercial com SKU, custo, margem, estoque e canais.</p></div></div><div class="form">${field("Nome","prdName")}${field("SKU","prdSku","text","SKU-"+uid().toUpperCase())}${select("Categoria","prdCategory",["Produtos","Serviços","Combos","Assinaturas","Digital"])}${field("Preço","prdPrice","number",0)}${field("Custo","prdCost","number",0)}${field("Estoque","prdStock","number",0)}${field("Estoque mínimo","prdMin","number",0)}${select("Canal principal","prdChannel",["Loja","Instagram","WhatsApp","Site","B2B","Marketplace"])}${textarea("Descrição","prdDesc")}</div><button class="btn" style="margin-top:12px" onclick="addProduct()">Adicionar produto</button></section><section class="card">${table(["SKU","Produto","Categoria","Preço","Custo","Margem","Estoque","Status","Ações"],db.products.map(p=>{const margin=p.price?((p.price-p.cost)/p.price*100):0;return [esc(p.sku),esc(p.name),esc(p.category),money(p.price),money(p.cost),margin.toFixed(1)+"%",p.stock,badge(p.active?"Ativo":"Inativo"),`<button class="mini" onclick="toggleActive('products','${p.id}')">${p.active?"Pausar":"Ativar"}</button><button class="mini danger" onclick="deleteItem('products','${p.id}')">Excluir</button>`]}))}</section>`;
}
function addProduct(){ const name=document.getElementById("prdName").value.trim(); if(!name)return toast("Digite o nome do produto."); db.products.unshift({id:uid(),name,sku:document.getElementById("prdSku").value,category:document.getElementById("prdCategory").value,price:n(document.getElementById("prdPrice").value),cost:n(document.getElementById("prdCost").value),stock:n(document.getElementById("prdStock").value),minStock:n(document.getElementById("prdMin").value),active:true,channel:document.getElementById("prdChannel").value,description:document.getElementById("prdDesc").value}); save(); toast("Produto cadastrado."); }
function toggleActive(collection,id){ const item=db[collection].find(x=>x.id===id); if(item)item.active=!item.active; save(); }
function deleteItem(collection,id){ if(!confirm("Excluir este registro?"))return; db[collection]=db[collection].filter(x=>x.id!==id); save(); }

function viewInventory(){ const critical=db.products.filter(p=>n(p.stock)<=n(p.minStock)); return `<section class="grid cols4">${kpi("Itens em estoque",db.products.reduce((s,p)=>s+n(p.stock),0),"Unidades totais")}${kpi("Estoque crítico",critical.length,"Abaixo do mínimo")}${kpi("Valor em estoque",money(db.products.reduce((s,p)=>s+n(p.stock)*n(p.cost),0)),"Custo parado")}${kpi("SKUs ativos",db.products.filter(p=>p.active).length,"Catálogo ativo")}</section><section class="card">${table(["SKU","Produto","Estoque","Mínimo","Custo unit.","Valor em estoque","Status","Ajuste"],db.products.map(p=>[esc(p.sku),esc(p.name),`<input type="number" value="${p.stock}" onchange="editField('products','${p.id}','stock',this.value,true)">`,`<input type="number" value="${p.minStock}" onchange="editField('products','${p.id}','minStock',this.value,true)">`,money(p.cost),money(n(p.stock)*n(p.cost)),badge(n(p.stock)<=n(p.minStock)?"Baixa":"Ativo"),`<button class="mini" onclick="stockAdd('${p.id}',1)">+1</button><button class="mini" onclick="stockAdd('${p.id}',-1)">-1</button>`]))}</section>`; }
function editField(collection,id,field,value,numeric=false){ const item=db[collection].find(x=>x.id===id); if(item)item[field]=numeric?n(value):value; save(); }
function stockAdd(id,qty){ const p=product(id); if(p)p.stock=Math.max(0,n(p.stock)+qty); save(); }

function viewPricing(){ const rows=db.products.map(p=>{const tax=p.price*db.settings.taxRate/100, card=p.price*db.settings.cardFee/100, market=p.price*db.settings.marketplaceFee/100, net=p.price-tax-card, profitUnit=net-p.cost, suggested=p.cost/Math.max(.01,(1-(db.settings.desiredMargin/100)-(db.settings.taxRate/100)-(db.settings.cardFee/100))), marketplacePrice=p.cost/Math.max(.01,(1-(db.settings.desiredMargin/100)-(db.settings.taxRate/100)-(db.settings.marketplaceFee/100))); return [esc(p.name),money(p.cost),money(p.price),money(tax),money(card),money(profitUnit),money(suggested),money(marketplacePrice)]}); return `<section class="grid cols4">${kpi("Margem desejada",db.settings.desiredMargin+"%","Configuração global")}${kpi("Taxa cartão",db.settings.cardFee+"%","Usada no cálculo")}${kpi("Marketplace",db.settings.marketplaceFee+"%","Comissão estimada")}${kpi("Impostos",db.settings.taxRate+"%","Percentual configurado")}</section><section class="card"><div class="card-header"><div><h2>Motor de precificação</h2><p>Preço sugerido considerando custo, imposto, taxa e margem.</p></div></div>${table(["Produto","Custo","Preço atual","Imposto","Cartão","Lucro atual","Preço sugerido","Preço marketplace"],rows)}</section>`; }

function viewFinance(){ const cash=db.cashMovements.reduce((s,m)=>s+(m.type==="Entrada"?n(m.value):-n(m.value)),0); return `<section class="grid cols4">${kpi("Receita",money(grossRevenue()),"Vendas")}${kpi("Despesas",money(expensesTotal()),"Custos operacionais")}${kpi("Compras",money(purchasesTotal()),"Fornecedores")}${kpi("Caixa líquido",money(cash),"Entradas - saídas")}</section><section class="grid cols2"><div class="card"><h2>Novo lançamento</h2><div class="form">${select("Tipo","finType",["Entrada","Saída"])}${field("Descrição","finDesc")}${field("Valor","finValue","number",0)}${select("Método","finMethod",["Pix","Crédito","Débito","Dinheiro","Boleto","Transferência"])}</div><button class="btn" style="margin-top:12px" onclick="addCashMovement()">Lançar no caixa</button></div><div class="card"><h2>Despesas operacionais</h2><div class="form">${select("Categoria","expCategory",["Marketing","Operacional","Equipe","Impostos","Fornecedor","Logística","Outros"])}${field("Descrição","expDesc")}${field("Valor","expValue","number",0)}</div><button class="btn ghost" style="margin-top:12px" onclick="addExpense()">Adicionar despesa</button></div></section><section class="card">${table(["Data","Tipo","Descrição","Método","Valor","Ações"],db.cashMovements.map(m=>[m.createdAt,badge(m.type),esc(m.description),esc(m.method),money(m.value),`<button class="mini danger" onclick="deleteItem('cashMovements','${m.id}')">Excluir</button>`]))}</section>`; }
function addCashMovement(){ db.cashMovements.unshift({id:uid(),type:document.getElementById("finType").value,description:document.getElementById("finDesc").value,value:n(document.getElementById("finValue").value),method:document.getElementById("finMethod").value,createdAt:today()}); save(); toast("Movimento lançado."); }
function addExpense(){ const value=n(document.getElementById("expValue").value), desc=document.getElementById("expDesc").value; db.expenses.unshift({id:uid(),category:document.getElementById("expCategory").value,description:desc,value,createdAt:today()}); db.cashMovements.unshift({id:uid(),type:"Saída",description:desc,value,method:"Operacional",createdAt:today()}); save(); toast("Despesa adicionada."); }

function viewClients(){ return `<section class="card"><div class="card-header"><div><h2>CRM Clientes</h2><p>Cadastro, segmentação, histórico e status comercial.</p></div></div><div class="form">${field("Nome","cliName")}${field("Telefone","cliPhone")}${field("E-mail","cliEmail","email")}${select("Segmento","cliSegment",["Novo","VIP","B2B","Recorrente","Influenciador","Inativo"])}${select("Status","cliStatus",["Ativo","Negociação","Pós-venda","Inativo"])}${field("Total já comprado","cliSpent","number",0)}${textarea("Observações","cliNotes")}</div><button class="btn" style="margin-top:12px" onclick="addClient()">Adicionar cliente</button></section><section class="card">${table(["Cliente","Contato","Segmento","Status","Total comprado","Observações","Ações"],db.clients.map(c=>[esc(c.name),`${esc(c.phone)}<br>${esc(c.email)}`,badge(c.segment),badge(c.status),money(c.totalSpent),esc(c.notes),`<button class="mini danger" onclick="deleteItem('clients','${c.id}')">Excluir</button>`]))}</section>`; }
function addClient(){ const name=document.getElementById("cliName").value.trim(); if(!name)return toast("Digite o nome do cliente."); db.clients.unshift({id:uid(),name,phone:document.getElementById("cliPhone").value,email:document.getElementById("cliEmail").value,segment:document.getElementById("cliSegment").value,status:document.getElementById("cliStatus").value,totalSpent:n(document.getElementById("cliSpent").value),notes:document.getElementById("cliNotes").value}); save(); toast("Cliente adicionado."); }

function viewSuppliers(){ return `<section class="card"><h2>Fornecedores</h2><div class="form">${field("Empresa","supName")}${field("Contato","supContact")}${field("Telefone","supPhone")}${select("Categoria","supCategory",["Insumos","Embalagens","Tecnologia","Marketing","Logística","Serviços"])}${field("Nota 1 a 5","supRating","number",5)}${textarea("Observações","supNotes")}</div><button class="btn" style="margin-top:12px" onclick="addSupplier()">Adicionar fornecedor</button></section><section class="card">${table(["Fornecedor","Contato","Categoria","Nota","Observações","Ações"],db.suppliers.map(s=>[esc(s.name),`${esc(s.contact)}<br>${esc(s.phone)}`,esc(s.category),"★".repeat(Math.max(1,Math.min(5,n(s.rating)))),esc(s.notes),`<button class="mini danger" onclick="deleteItem('suppliers','${s.id}')">Excluir</button>`]))}</section>`; }
function addSupplier(){ const name=document.getElementById("supName").value.trim(); if(!name)return toast("Digite o fornecedor."); db.suppliers.unshift({id:uid(),name,contact:document.getElementById("supContact").value,phone:document.getElementById("supPhone").value,category:document.getElementById("supCategory").value,rating:n(document.getElementById("supRating").value),notes:document.getElementById("supNotes").value}); save(); toast("Fornecedor cadastrado."); }

function viewPurchases(){ return `<section class="grid cols4">${kpi("Compras totais",money(purchasesTotal()),"Histórico cadastrado")}${kpi("Pedidos recebidos",db.purchases.filter(p=>p.status==="Recebido").length,"Concluídos")}${kpi("A caminho",db.purchases.filter(p=>p.status==="A caminho").length,"Logística")}${kpi("Fornecedores",db.suppliers.length,"Base ativa")}</section><section class="card"><h2>Nova compra</h2><div class="form">${select("Fornecedor","purSupplier",db.suppliers.map(s=>s.name))}${field("Descrição","purDesc")}${field("Valor","purValue","number",0)}${select("Status","purStatus",["Solicitado","A caminho","Recebido","Cancelado"])}</div><button class="btn" style="margin-top:12px" onclick="addPurchase()">Adicionar compra</button></section><section class="card">${table(["Data","Fornecedor","Descrição","Valor","Status","Ações"],db.purchases.map(p=>[p.createdAt,esc(supplier(p.supplierId)?.name||""),esc(p.description),money(p.value),badge(p.status),`<button class="mini danger" onclick="deleteItem('purchases','${p.id}')">Excluir</button>`]))}</section>`; }
function addPurchase(){ const f=db.suppliers.find(x=>x.name===document.getElementById("purSupplier").value); db.purchases.unshift({id:uid(),supplierId:f?.id||"",description:document.getElementById("purDesc").value,value:n(document.getElementById("purValue").value),status:document.getElementById("purStatus").value,createdAt:today()}); save(); toast("Compra adicionada."); }

function viewMarketing(){ return `<section class="grid cols4">${kpi("Campanhas",db.campaigns.length,"Total")}${kpi("Budget",money(db.campaigns.reduce((s,c)=>s+n(c.budget),0)),"Investimento")}${kpi("Leads",db.campaigns.reduce((s,c)=>s+n(c.leads),0),"Captados")}${kpi("Vendas",db.campaigns.reduce((s,c)=>s+n(c.sales),0),"Atribuídas")}</section><section class="card"><h2>Nova campanha</h2><div class="form">${field("Nome","campName")}${select("Canal","campChannel",["Instagram","TikTok","WhatsApp","Google","E-mail","Influenciadores","Offline"])}${field("Orçamento","campBudget","number",0)}${field("Leads","campLeads","number",0)}${field("Vendas","campSales","number",0)}${select("Status","campStatus",["Planejada","Ativa","Pausada","Concluído"])}${textarea("Objetivo","campObjective")}</div><button class="btn" style="margin-top:12px" onclick="addCampaign()">Criar campanha</button></section><section class="card">${table(["Campanha","Canal","Budget","Leads","Vendas","Conversão","Status","Ações"],db.campaigns.map(c=>[esc(c.name),esc(c.channel),money(c.budget),c.leads,c.sales,((n(c.sales)/Math.max(1,n(c.leads)))*100).toFixed(1)+"%",badge(c.status),`<button class="mini danger" onclick="deleteItem('campaigns','${c.id}')">Excluir</button>`]))}</section>`; }
function addCampaign(){ const name=document.getElementById("campName").value.trim(); if(!name)return toast("Digite o nome da campanha."); db.campaigns.unshift({id:uid(),name,channel:document.getElementById("campChannel").value,budget:n(document.getElementById("campBudget").value),leads:n(document.getElementById("campLeads").value),sales:n(document.getElementById("campSales").value),status:document.getElementById("campStatus").value,start:today(),objective:document.getElementById("campObjective").value}); save(); toast("Campanha criada."); }

function viewInstagram(){ const week=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"]; return `<section class="grid cols3">${kpi("Posts planejados",db.posts.length,"Calendário")}${kpi("Rascunhos",db.posts.filter(p=>p.status==="Rascunho").length,"Aguardando criação")}${kpi("Publicados",db.posts.filter(p=>p.status==="Publicado").length,"Conteúdo no ar")}</section><section class="grid cols2"><div class="card"><h2>Planejar post</h2><div class="form">${field("Título","postTitle")}${select("Plataforma","postPlatform",["Instagram","Stories","Reels","TikTok","LinkedIn","WhatsApp"])}${select("Formato","postFormat",["Carrossel","Imagem única","Vídeo curto","Story","Live","Anúncio"])}${select("Objetivo","postGoal",["Alcance","Engajamento","Vendas","Relacionamento","Prova social","Lançamento"])}${field("Data","postDate","date",today())}${select("Status","postStatus",["Rascunho","Planejado","Em produção","Aprovado","Publicado"])}${textarea("Legenda","postCaption")}</div><div class="actions" style="margin-top:12px"><button class="btn" onclick="addPost()">Salvar post</button><button class="btn ghost" onclick="generateCaption()">Gerar legenda elegante</button></div></div><div class="card"><h2>Banco de ideias rápidas</h2><div class="list">${item("✨","Lançamento premium","Mostre o detalhe que torna o produto especial.")}${item("🎬","Bastidores","Vídeo curto mostrando processo, cuidado e qualidade.")}${item("💬","Prova social","Print ou depoimento com design limpo e elegante.")}${item("📊","Post educativo","Explique valor, benefício ou transformação.")}</div></div></section><section class="card"><div class="card-header"><div><h2>Calendário editorial</h2><p>Visão semanal simplificada.</p></div></div><div class="calendar">${week.map((d,idx)=>`<div class="day-card"><strong>${d}</strong>${db.posts.filter((_,i)=>i%7===idx).map(p=>`<span>${badge(p.status)} ${esc(p.title)}</span>`).join("")||`<span class="hint">Livre</span>`}</div>`).join("")}</div></section><section class="card">${table(["Data","Título","Plataforma","Formato","Objetivo","Status","Legenda","Ações"],db.posts.map(p=>[p.date,esc(p.title),esc(p.platform),esc(p.format),esc(p.goal),badge(p.status),esc(p.caption),`<button class="mini danger" onclick="deleteItem('posts','${p.id}')">Excluir</button>`]))}</section>`; }
function addPost(){ const title=document.getElementById("postTitle").value.trim(); if(!title)return toast("Digite o título do post."); db.posts.unshift({id:uid(),title,platform:document.getElementById("postPlatform").value,format:document.getElementById("postFormat").value,status:document.getElementById("postStatus").value,date:document.getElementById("postDate").value,caption:document.getElementById("postCaption").value,goal:document.getElementById("postGoal").value}); save(); toast("Post planejado."); }
function generateCaption(){ const goal=document.getElementById("postGoal").value||"Vendas"; const captions={Alcance:"Existe um detalhe que muda completamente a percepção de uma marca: a forma como ela entrega valor. Hoje, esse detalhe aparece em cada escolha, em cada acabamento e em cada experiência. Salve este post para lembrar.",Engajamento:"Vamos fazer um teste? Qual detalhe mais chama sua atenção quando uma marca quer transmitir elegância, confiança e qualidade? Responde aqui nos comentários.",Vendas:"Você não está comprando apenas um produto. Está escolhendo praticidade, qualidade e uma experiência pensada em cada detalhe. Solicite agora e veja a diferença.",Relacionamento:"Por trás de uma marca forte existe cuidado, constância e muita atenção aos detalhes. Esse é um pouco do nosso processo.","Prova social":"A melhor forma de medir qualidade é ver quem já viveu a experiência. Esse feedback mostra exatamente o que buscamos entregar todos os dias.",Lançamento:"Algo novo está chegando. Mais elegante, mais estratégico e pensado para elevar sua experiência desde o primeiro contato."}; document.getElementById("postCaption").value=captions[goal]||captions.Vendas; toast("Legenda gerada."); }

function viewTeam(){ return `<section class="grid cols4">${kpi("Colaboradores",db.employees.length,"Equipe cadastrada")}${kpi("Folha estimada",money(db.employees.reduce((s,e)=>s+n(e.salary),0)),"Salários")}${kpi("Performance média",(db.employees.reduce((s,e)=>s+n(e.performance),0)/Math.max(1,db.employees.length)).toFixed(1)+"%","Indicador interno")}${kpi("Ativos",db.employees.filter(e=>e.status==="Ativo").length,"Em operação")}</section><section class="card"><h2>Novo colaborador</h2><div class="form">${field("Nome","empName")}${field("Cargo","empRole")}${select("Departamento","empDept",["Comercial","Marketing","Operações","Financeiro","RH","Tecnologia","Diretoria"])}${field("Salário","empSalary","number",0)}${select("Status","empStatus",["Ativo","Férias","Afastado","Desligado"])}${field("Performance %","empPerf","number",90)}</div><button class="btn" style="margin-top:12px" onclick="addEmployee()">Adicionar colaborador</button></section><section class="card">${table(["Nome","Cargo","Departamento","Salário","Status","Performance","Ações"],db.employees.map(e=>[esc(e.name),esc(e.role),esc(e.department),money(e.salary),badge(e.status),`<div class="progress"><span style="width:${Math.min(100,n(e.performance))}%"></span></div>`,`<button class="mini danger" onclick="deleteItem('employees','${e.id}')">Excluir</button>`]))}</section>`; }
function addEmployee(){ const name=document.getElementById("empName").value.trim(); if(!name)return toast("Digite o nome."); db.employees.unshift({id:uid(),name,role:document.getElementById("empRole").value,department:document.getElementById("empDept").value,salary:n(document.getElementById("empSalary").value),status:document.getElementById("empStatus").value,performance:n(document.getElementById("empPerf").value)}); save(); toast("Colaborador adicionado."); }

function viewTasks(){ return `<section class="grid cols4">${kpi("Tarefas",db.tasks.length,"Total")}${kpi("Pendentes",db.tasks.filter(t=>t.status==="Pendente").length,"A iniciar")}${kpi("Em andamento",db.tasks.filter(t=>t.status==="Em andamento").length,"Execução")}${kpi("Alta prioridade",db.tasks.filter(t=>t.priority==="Alta").length,"Críticas")}</section><section class="card"><h2>Nova tarefa</h2><div class="form">${field("Título","taskTitle")}${select("Responsável / área","taskOwner",["Diretoria","Comercial","Marketing","Operações","Financeiro","RH","Tecnologia"])}${select("Prioridade","taskPriority",["Baixa","Média","Alta"])}${select("Status","taskStatus",["Pendente","Em andamento","Concluído","Atrasado"])}${field("Prazo","taskDue","date",today())}</div><button class="btn" style="margin-top:12px" onclick="addTask()">Adicionar tarefa</button></section><section class="grid cols3">${["Pendente","Em andamento","Concluído"].map(st=>`<div class="card"><h3>${st}</h3><div class="list">${db.tasks.filter(t=>t.status===st).map(t=>item(t.priority==="Alta"?"🔥":"✅",esc(t.title),`${esc(t.owner)} • ${t.dueDate} • ${badge(t.priority)}`,`<button class="mini" onclick="taskStatus('${t.id}','Concluído')">Concluir</button><button class="mini danger" onclick="deleteItem('tasks','${t.id}')">Excluir</button>`)).join("")||"<p>Nada aqui.</p>"}</div></div>`).join("")}</section>`; }
function addTask(){ const title=document.getElementById("taskTitle").value.trim(); if(!title)return toast("Digite o título."); db.tasks.unshift({id:uid(),title,owner:document.getElementById("taskOwner").value,priority:document.getElementById("taskPriority").value,status:document.getElementById("taskStatus").value,dueDate:document.getElementById("taskDue").value}); save(); toast("Tarefa criada."); }
function taskStatus(id,status){ const t=db.tasks.find(x=>x.id===id); if(t)t.status=status; save(); }


function periodRows(rows, dateKey = "createdAt") {
  return rows.filter(row => {
    const d = row[dateKey] || row.date || row.start || row.dueDate || "";
    if (reportFilters.from && d < reportFilters.from) return false;
    if (reportFilters.to && d > reportFilters.to) return false;
    return true;
  });
}

function setReportFilter(key, value) {
  reportFilters[key] = value;
  render();
}

function clearReportFilter() {
  reportFilters = { from: "", to: "" };
  render();
}

function exportReportCsv() {
  const sales = periodRows(db.sales);
  const expenses = periodRows(db.expenses);
  const purchases = periodRows(db.purchases);
  const revenue = sales.reduce((s,x)=>s+n(x.total),0);
  const expensesValue = expenses.reduce((s,x)=>s+n(x.value),0);
  const purchasesValue = purchases.reduce((s,x)=>s+n(x.value),0);
  const netProfit = revenue - expensesValue - purchasesValue;
  const ownerShare = netProfit > 0 ? netProfit * 0.5 : 0;
  const reinvestShare = netProfit > 0 ? netProfit * 0.5 : 0;

  const lines = [
    ["Relatório", "Valor"],
    ["Período inicial", reportFilters.from || "Todos"],
    ["Período final", reportFilters.to || "Todos"],
    ["Faturamento bruto", revenue],
    ["Despesas operacionais", expensesValue],
    ["Compras / fornecedores", purchasesValue],
    ["Lucro líquido estimado", netProfit],
    ["Retirada pessoal 50%", ownerShare],
    ["Reinvestimento 50%", reinvestShare],
    ["Ticket médio", revenue / Math.max(1, sales.length)],
    ["Quantidade de vendas", sales.length],
    ["Quantidade de pedidos", periodRows(db.orders).length]
  ];

  const csv = lines.map(row => row.map(cell => `"${String(cell).replaceAll('"','""')}"`).join(";")).join("\\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "relatorio-financeiro-enterprise.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast("Relatório CSV exportado.");
}

function viewReports(){
  const sales = periodRows(db.sales);
  const expenses = periodRows(db.expenses);
  const purchases = periodRows(db.purchases);
  const orders = periodRows(db.orders);
  const campaigns = periodRows(db.campaigns, "start");
  const posts = periodRows(db.posts, "date");
  const tasks = periodRows(db.tasks, "dueDate");

  const revenue = sales.reduce((s,x)=>s+n(x.total),0);
  const expensesValue = expenses.reduce((s,x)=>s+n(x.value),0);
  const purchasesValue = purchases.reduce((s,x)=>s+n(x.value),0);
  const totalCosts = expensesValue + purchasesValue;
  const netProfit = revenue - totalCosts;
  const ownerShare = netProfit > 0 ? netProfit * 0.5 : 0;
  const reinvestShare = netProfit > 0 ? netProfit * 0.5 : 0;
  const avgTicket = revenue / Math.max(1, sales.length);
  const goalPercent = (revenue / Math.max(1, db.settings.monthlyGoal)) * 100;
  const margin = (netProfit / Math.max(1, revenue)) * 100;
  const breakEven = totalCosts;
  const remainingToGoal = Math.max(0, db.settings.monthlyGoal - revenue);

  const byProduct = db.products.map(p => {
    const list = sales.filter(s => s.productId === p.id);
    const qty = list.reduce((a,b)=>a+n(b.qty),0);
    const total = list.reduce((a,b)=>a+n(b.total),0);
    const estimatedCost = qty * n(p.cost);
    const gross = total - estimatedCost;
    return { label:p.name, value:total, qty, cost:estimatedCost, gross };
  }).filter(x => x.value > 0).sort((a,b)=>b.value-a.value);

  const byChannel = groupTotal(sales, "channel", "total");
  const byPayment = groupTotal(sales, "payment", "total");
  const byExpense = groupTotal(expenses, "category", "value");

  const dreRows = [
    ["Faturamento bruto", money(revenue), "Tudo que entrou em vendas no período."],
    ["(-) Despesas operacionais", money(expensesValue), "Marketing, equipe, logística, impostos, operação etc."],
    ["(-) Compras / fornecedores", money(purchasesValue), "Reposição, fornecedores e compras cadastradas."],
    ["(=) Lucro líquido estimado", money(netProfit), netProfit >= 0 ? "Resultado positivo." : "Atenção: resultado negativo."],
    ["Retirada pessoal 50%", money(ownerShare), "Parte do lucro líquido para você."],
    ["Reinvestimento 50%", money(reinvestShare), "Parte reservada para crescer a empresa."],
    ["Margem líquida", margin.toFixed(1) + "%", "Lucro líquido dividido pelo faturamento."],
    ["Ponto de equilíbrio", money(breakEven), "Quanto precisa vender para cobrir gastos e compras."],
    ["Falta para meta", money(remainingToGoal), "Quanto falta para bater a meta configurada."]
  ];

  const productRows = byProduct.map(p => [
    esc(p.label),
    p.qty,
    money(p.value),
    money(p.cost),
    money(p.gross),
    ((p.gross / Math.max(1, p.value))*100).toFixed(1)+"%"
  ]);

  const channelRows = byChannel.map(c => [
    esc(c.label),
    money(c.value),
    ((c.value / Math.max(1, revenue))*100).toFixed(1)+"%"
  ]);

  const paymentRows = byPayment.map(c => [
    esc(c.label),
    money(c.value),
    ((c.value / Math.max(1, revenue))*100).toFixed(1)+"%"
  ]);

  const expenseRows = byExpense.map(e => [
    esc(e.label),
    money(e.value),
    ((e.value / Math.max(1, expensesValue))*100).toFixed(1)+"%"
  ]);

  const campaignRows = campaigns.map(c => {
    const estimatedRevenue = n(c.sales) * avgTicket;
    const roi = ((estimatedRevenue - n(c.budget)) / Math.max(1, n(c.budget))) * 100;
    return [esc(c.name), esc(c.channel), money(c.budget), c.leads, c.sales, money(estimatedRevenue), roi.toFixed(1)+"%", badge(c.status)];
  });

  const operationalRows = [
    ["Pedidos no período", orders.length],
    ["Pedidos em aberto", orders.filter(o=>!["Entregue","Cancelado"].includes(o.status)).length],
    ["Posts planejados/publicados", posts.length],
    ["Tarefas em aberto", tasks.filter(t=>t.status!=="Concluído").length],
    ["Produtos ativos", db.products.filter(p=>p.active).length],
    ["Itens com estoque baixo", db.products.filter(p=>n(p.stock)<=n(p.minStock)).length],
    ["Clientes cadastrados", db.clients.length],
    ["Fornecedores cadastrados", db.suppliers.length]
  ];

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2>Central de relatórios completos</h2>
          <p>Analise faturamento, gastos, lucro líquido, retirada pessoal, reinvestimento e performance geral da empresa.</p>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="exportReportCsv()">Exportar CSV</button>
          <button class="btn ghost" onclick="clearReportFilter()">Limpar período</button>
        </div>
      </div>
      <div class="form">
        ${field("Data inicial", "reportFrom", "date", reportFilters.from)}
        ${field("Data final", "reportTo", "date", reportFilters.to)}
      </div>
      <div class="actions" style="margin-top:12px">
        <button class="btn" onclick="setReportFilter('from', document.getElementById('reportFrom').value); setReportFilter('to', document.getElementById('reportTo').value)">Aplicar filtro</button>
      </div>
    </section>

    <section class="grid cols4">
      ${kpi("Faturamento bruto", money(revenue), `${sales.length} venda(s) no período`)}
      ${kpi("Gastos totais", money(totalCosts), "Despesas + compras")}
      ${kpi("Lucro líquido", money(netProfit), margin.toFixed(1)+"% de margem")}
      ${kpi("Meta atingida", goalPercent.toFixed(1)+"%", `${money(remainingToGoal)} para bater a meta`)}
    </section>

    <section class="grid cols4">
      ${kpi("Retirada pessoal", money(ownerShare), "50% do lucro líquido")}
      ${kpi("Reinvestimento", money(reinvestShare), "50% para crescer a empresa")}
      ${kpi("Ticket médio", money(avgTicket), "Média por venda")}
      ${kpi("Ponto de equilíbrio", money(breakEven), "Mínimo para cobrir custos")}
    </section>

    <section class="grid cols2">
      <div class="card">
        <div class="card-header"><div><h2>Divisão do lucro</h2><p>Regra automática: 50% para você e 50% para reinvestir.</p></div></div>
        ${netProfit > 0 ? `
          <div class="grid">
            ${item("👤","Sua retirada",`${money(ownerShare)} separados para uso pessoal.`)}
            ${item("🚀","Reinvestimento",`${money(reinvestShare)} reservados para estoque, marketing, estrutura e crescimento.`)}
            ${item("📌","Sugestão prática",`Use o reinvestimento primeiro em itens com retorno: estoque de alto giro, anúncios, embalagens, melhoria visual e tecnologia.`)}
          </div>
        ` : `
          <div class="grid">
            ${item("⚠️","Sem lucro para dividir",`O resultado atual está em ${money(netProfit)}. Primeiro é necessário cobrir os gastos.`)}
            ${item("📌","Prioridade",`Reduzir custos, revisar preço de venda e aumentar ticket médio antes de retirar valor pessoal.`)}
          </div>
        `}
      </div>

      <div class="card">
        <div class="card-header"><div><h2>Saúde financeira</h2><p>Leitura rápida do resultado.</p></div></div>
        <div class="list">
          ${item("💰","Receita",`${money(revenue)} vendidos no período.`)}
          ${item("📉","Gastos",`${money(totalCosts)} consumidos entre despesas e compras.`)}
          ${item("📊","Margem líquida",`${margin.toFixed(1)}% de margem estimada.`)}
          ${item("🎯","Meta",goalPercent >= 100 ? `Meta batida com ${goalPercent.toFixed(1)}%.` : `Faltam ${money(remainingToGoal)} para bater a meta.`)}
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header"><div><h2>DRE simplificada</h2><p>Demonstrativo de Resultado completo e direto.</p></div></div>
      ${table(["Indicador", "Valor", "Leitura"], dreRows)}
    </section>

    <section class="grid cols2">
      <div class="card">
        <div class="card-header"><div><h2>Vendas por canal</h2><p>Onde a empresa está vendendo mais.</p></div></div>
        ${barChart(byChannel)}
        ${table(["Canal", "Faturamento", "Participação"], channelRows.length ? channelRows : [["Sem vendas", "-", "-"]])}
      </div>
      <div class="card">
        <div class="card-header"><div><h2>Formas de pagamento</h2><p>Distribuição financeira por método.</p></div></div>
        ${barChart(byPayment)}
        ${table(["Pagamento", "Valor", "Participação"], paymentRows.length ? paymentRows : [["Sem vendas", "-", "-"]])}
      </div>
    </section>

    <section class="card">
      <div class="card-header"><div><h2>Produtos mais importantes</h2><p>Faturamento, custo estimado e lucro bruto por produto.</p></div></div>
      ${table(["Produto", "Unidades", "Faturamento", "Custo estimado", "Lucro bruto", "Margem bruta"], productRows.length ? productRows : [["Sem vendas", "-", "-", "-", "-", "-"]])}
    </section>

    <section class="grid cols2">
      <div class="card">
        <div class="card-header"><div><h2>Gastos por categoria</h2><p>Entenda para onde o dinheiro está indo.</p></div></div>
        ${expenseRows.length ? table(["Categoria", "Valor", "Participação"], expenseRows) : "<p>Nenhuma despesa no período.</p>"}
      </div>

      <div class="card">
        <div class="card-header"><div><h2>Compras e fornecedores</h2><p>Controle de compras cadastradas no período.</p></div></div>
        ${table(["Data", "Fornecedor", "Descrição", "Valor", "Status"], purchases.length ? purchases.map(p=>[
          p.createdAt,
          esc(supplier(p.supplierId)?.name || "Fornecedor"),
          esc(p.description),
          money(p.value),
          badge(p.status)
        ]) : [["Sem compras", "-", "-", "-", "-"]])}
      </div>
    </section>

    <section class="card">
      <div class="card-header"><div><h2>Marketing e ROI</h2><p>Campanhas, investimento, leads, vendas e retorno estimado.</p></div></div>
      ${table(["Campanha", "Canal", "Budget", "Leads", "Vendas", "Receita estimada", "ROI", "Status"], campaignRows.length ? campaignRows : [["Sem campanha", "-", "-", "-", "-", "-", "-", "-"]])}
    </section>

    <section class="grid cols2">
      <div class="card">
        <div class="card-header"><div><h2>Operação geral</h2><p>Resumo de pedidos, posts, tarefas e cadastros.</p></div></div>
        ${table(["Indicador", "Quantidade"], operationalRows)}
      </div>

      <div class="card">
        <div class="card-header"><div><h2>Plano de reinvestimento sugerido</h2><p>Como distribuir os 50% reservados para crescer.</p></div></div>
        ${table(["Destino", "Percentual", "Valor sugerido"], [
          ["Estoque / fornecedores", "40%", money(reinvestShare * 0.40)],
          ["Marketing / anúncios", "25%", money(reinvestShare * 0.25)],
          ["Embalagem / experiência", "15%", money(reinvestShare * 0.15)],
          ["Tecnologia / sistema", "10%", money(reinvestShare * 0.10)],
          ["Reserva de emergência", "10%", money(reinvestShare * 0.10)]
        ])}
      </div>
    </section>
  `;
}

function viewSettings(){ return `<section class="card"><div class="card-header"><div><h2>Configurações empresariais</h2><p>Ajustes globais do sistema, taxas e identidade inicial.</p></div></div><div class="form">${field("Nome da empresa","setName","text",db.settings.companyName)}${field("CNPJ / Documento","setDoc","text",db.settings.document)}${field("WhatsApp com DDI","setWhatsapp","text",db.settings.whatsapp)}${field("Meta mensal","setGoal","number",db.settings.monthlyGoal)}${field("Impostos %","setTax","number",db.settings.taxRate)}${field("Taxa cartão %","setCard","number",db.settings.cardFee)}${field("Marketplace %","setMarket","number",db.settings.marketplaceFee)}${field("Margem desejada %","setMargin","number",db.settings.desiredMargin)}</div><button class="btn" style="margin-top:12px" onclick="saveSettings()">Salvar configurações</button>
      <div class="card" style="margin-top:16px">
        <h3>Temas de cores</h3>
        <p>Escolha uma base visual. Depois podemos personalizar cada cor com a identidade final.</p>
        <div class="theme-palette">
          <button class="theme-dot husky" title="Husky" onclick="setTheme('husky')"></button>
          <button class="theme-dot clean" title="Clean" onclick="setTheme('clean')"></button>
          <button class="theme-dot kraft" title="Kraft" onclick="setTheme('kraft')"></button>
          <button class="theme-dot dark" title="Dark" onclick="setTheme('dark')"></button>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <h3>Som de pedido</h3>
        <p>Quando um cliente fizer um pedido no app, o painel toca um som curto e elegante.</p>
        <button class="btn ghost" onclick="toggleOrderSound()" id="soundToggleSettings">Alternar som</button>
      </div>
</section><section class="grid cols3">${item("🧠","Tecnologias","HTML, CSS, JavaScript, Node.js, JSON, SQL e TypeScript.")}${item("💾","Banco local",SERVER_MODE?"Salvando em data/db.json via Node.js.":"Salvando no navegador. Rode node server.js para banco JSON.")}${item("🚀","Próxima evolução","Conectar Supabase/PostgreSQL, login, permissões e multiusuário.")}</section>`; }
function saveSettings(){ db.settings.companyName=document.getElementById("setName").value; db.settings.document=document.getElementById("setDoc").value; db.settings.whatsapp=document.getElementById("setWhatsapp").value; db.settings.monthlyGoal=n(document.getElementById("setGoal").value); db.settings.taxRate=n(document.getElementById("setTax").value); db.settings.cardFee=n(document.getElementById("setCard").value); db.settings.marketplaceFee=n(document.getElementById("setMarket").value); db.settings.desiredMargin=n(document.getElementById("setMargin").value); save(); toast("Configurações salvas."); }

function exportBackup(){ const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="enterprise-control-suite-backup.json"; a.click(); URL.revokeObjectURL(url); }
function importBackup(event){ const file=event.target.files[0]; if(!file)return; const reader=new FileReader(); reader.onload=()=>{ try{ db=JSON.parse(reader.result); save(); toast("Backup importado."); } catch { toast("Arquivo inválido."); } }; reader.readAsText(file); }
function resetDatabase(){ if(!confirm("Apagar tudo e voltar ao modelo inicial?"))return; db=structuredClone(defaultDB); cart=[]; save(); toast("Sistema resetado."); }

applyTheme();
render();
updateAuthView();
updateSoundButton();
syncFromServer();
setInterval(syncFromServer, 3000);
