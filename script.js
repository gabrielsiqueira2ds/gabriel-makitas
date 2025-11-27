/* script.js — lógica de UI, carrinho, persistência e checkout via WhatsApp */

/* ========== CONFIGURAÇÕES ========== */
// Substitua pelo seu número no formato internacional sem sinais.
// Ex: Brasil: 55 (código) + DDD + número => 5511999999999
const WHATSAPP_NUMBER = '16988756081'; // <-- coloque seu número aqui

/* ========== DADOS DE PRODUTOS (exemplo) ========== */
const PRODUCTS = [
  { id: 'p1', name: 'Parafusadeira 12V Makita', price: 399.90, old: 499.90, img: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSLu-gv6xSl10Z250ZCDdUNotz7RuANXKG-r67gm4_i3fTAPjlHp8WW_BJSb8ZtTNilyTzsOEFo5uJcBMBKxt2P6TdKkGzNRjWtbN7nyMbION_KRxM45IiiuCoArKNdSgMe6uMDN9IdSEA&usqp=CAc' },
  { id: 'p2', name: 'Furadeira de Impacto 650W', price: 299.90, old: 349.90, img: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRKOONt2xwuF7y69AKV7Ayu7EnY3Vg8DYwb0AxI0UBMjjk6vNTdSItYrUeTbtxLVEw_HL_VPeWL367A5PwGMAYm7YlzZUHLV4GfyN6D58fgqrHryWBClJgn4Ixl_SFH&usqp=CAc' },
  { id: 'p3', name: 'Lixadeira Orbital 200W', price: 720.00, old: 849.90, img: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcS4XrW9OZ9FQe9qaqRYi17srDresxID-KAHy1syKCn-KG5ZEnFrzyPIjbU1vqYl_1gsdnrKIn904uXviDXW7_LM5Qm6CyN4q29DY6F1P2SsOmSOWYsiqTrtTU-nkdYnwwL1lF_k8eyeig&usqp=CAc' },
  { id: 'p4', name: 'Serra Tico-Tico 450W', price: 240.00, old: 310.00, img: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcSyMUW9-9t4kbCqY845zs83DiWzIJJdG65WgD6zrcqCVg2oaEHJLbWou8ClzlX3S5_-gTgs6WVN0L2lxwBXDtx9OrFZBgSua1nJRURUrkGAY6P4HD3Q-1yO9kcss2CMs4ZDB3eNKiU&usqp=CAc' },
  { id: 'p5', name: 'Martelete 800W', price: 899.00, old: 1099.00, img: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcSUPn5JsONguBF7b7AAOluDOCeKntWPjUF3UkQjaNKcQKLGVaHocecNfOoC6ibfofeCRObwMvng9n7bVnkD7OmNATv06iEhi4W3CR7xiepHhLQD0sTFWmYNR6ysyv8nmsDyK24UaQ&usqp=CAc' },
  { id: 'p6', name: 'Esmerilhadeira 700W', price: 199.90, old: 249.90, img: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQ6F0acuejAMYwPv61ggAMgsAU4D93X-FZhUTap0B8Qc2uSDjoEdbDDPIq8WV_KemFJXZdX-9a60x3OR2mli__MUBVbRO8zjpCTAn3qJWRdIaneE6twazPoYuw9jd4Fz89Y0abfxnA&usqp=CAc' },
  { id: 'p7', name: 'Parafusadeira Impacto', price: 459.00, old: 529.90, img: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcSioeRh73DEeSxFJRa9K9uOtjuxZITtbNsgO4kaMLl7jzah7Nw70AC9PURPRCcwi_T6fgAiX28_36pBUiCGE0a09TYOZwgLotDfuBeYSmdGWh3uuqyboHOLc35SE0wJzmqD6LmGgguk3A&usqp=CAc' },
  { id: 'p8', name: 'Serra Circular 1200W', price: 1299.00, old: 1499.00, img: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQCeAg2r95bBqIPCnChs2Ty19zCRVnyaeY4gfTPPzb70dfO4iiew5VSO_lB1yayj44Iyv6gUc--yJbmdznUD0tDds_kqGwH8gMPfmtR1-JM2BuaftKfsPzYPsHNbb87uPnrQHaJbA&usqp=CAcSSS' }
];

/* ========== SELETORES ========== */
const carousel = document.getElementById('carousel');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const searchInput = document.getElementById('search');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const cartEl = document.getElementById('cart');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');
const yearEl = document.getElementById('year');


/* ========== ESTADO ========== */
const CART_KEY = 'makita_cart_v1';
let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');




/* ========== HELPERS ========== */
function formatBRL(v){
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

/* ========== RENDERIZAÇÃO DO CARROSSEL/PRODUTOS ========== */
function renderProducts(list){
  carousel.innerHTML = '';
  list.forEach(prod=>{
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="card-media" role="img" aria-label="${prod.name}">
        <img src="${prod.img}" alt="${prod.name}" loading="lazy">
      </div>
      <div class="product-title">${prod.name}</div>
      <div>
        <span class="product-price">${formatBRL(prod.price)}</span>
        <span class="product-old"> ${formatBRL(prod.old)}</span>
      </div>
      <div class="card-actions">
        <button class="btn view-btn" data-id="${prod.id}">Detalhes</button>
        <button class="btn add-btn" data-id="${prod.id}">Adicionar</button>
      </div>
    `;
    // adicionar eventos
    card.querySelector('.add-btn').addEventListener('click', ()=> addToCart(prod.id));
    card.querySelector('.view-btn').addEventListener('click', ()=> showDetails(prod));
    carousel.appendChild(card);
  });
}

/* ========== DETALHES (simples) ========== */
function showDetails(prod){
  alert(`${prod.name}\n\nPreço: ${formatBRL(prod.price)}\n\nDescrição: Ferramenta Makita — ideal para uso profissional.`);
}

/* ========== CARRINHO ========== */
function addToCart(id){
  const prod = PRODUCTS.find(p=>p.id===id);
  if(!prod) return;

  const existing = cart.find(i=>i.id === id);
  if(existing){
    existing.qty += 1;
  } else {
    cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  }

  saveCart();
  updateCartUI();
  mostrarToast(); // <<< AVISO ADICIONADO
}


function removeFromCart(index){
  if(index < 0 || index >= cart.length) return;
  cart.splice(index,1);
  saveCart();
  updateCartUI();
}

function updateCartUI(){
  cartItemsEl.innerHTML = '';
  let total = 0;
  cart.forEach((item, i)=>{
    total += item.price * item.qty;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${(PRODUCTS.find(p=>p.id===item.id)||{}).img || ''}" alt="${item.name}">
      <div class="item-info">
        <div><strong>${item.name}</strong></div>
        <div>${item.qty} × ${formatBRL(item.price)}</div>
        <div>
          <button class="remove" data-i="${i}">Remover</button>
        </div>
      </div>
    `;
    div.querySelector('.remove').addEventListener('click', ()=> {
      if(confirm('Remover este item do carrinho?')) removeFromCart(i);
    });
    cartItemsEl.appendChild(div);
  });
  cartTotalEl.textContent = `Total: ${formatBRL(total)}`;
  cartCount.textContent = cart.reduce((s,i)=>s + (i.qty||1), 0);
  // acessibilidade
  cartEl.setAttribute('aria-hidden', cartEl.classList.contains('open') ? 'false' : 'true');
}

/* ========== CHECKOUT -> WhatsApp ========== */
function checkoutViaWhatsApp(){
  if(cart.length === 0){
    alert('Carrinho vazio. Adicione produtos antes de finalizar.');
    return;
  }
  // montar mensagem com resumo
  let total = 0;
  let lines = ['Olá! Gostaria de fazer o pedido:'];
  cart.forEach((it, i)=>{
    const line = `${it.qty}x ${it.name} — ${formatBRL(it.price)} cada`;
    lines.push(line);
    total += it.qty * it.price;
  });
  lines.push(`Total: ${formatBRL(total)}`);
  lines.push('Nome: ');
  lines.push('Endereço: ');
  const message = encodeURIComponent(lines.join('\n'));
  // abrir WhatsApp Web / App
  // use "https://wa.me/<number>?text=..." or "https://api.whatsapp.com/send?phone=...&text=..."
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  // abre em nova aba
  window.open(url, '_blank');
}

/* ========== CARROSSEL NAVEGAÇÃO (simples e leve) ========== */
function scrollCarouselBy(offset){
  carousel.scrollBy({ left: offset, behavior: 'smooth' });
}

/* ========== FILTRO DE BUSCA ========== */
function filterProducts(term){
  const t = (term || '').trim().toLowerCase();
  if(!t) return PRODUCTS;
  return PRODUCTS.filter(p => p.name.toLowerCase().includes(t));
}

/* ========== INICIALIZAÇÃO E EVENTOS ========== */
document.addEventListener('DOMContentLoaded', ()=>{
  yearEl.textContent = new Date().getFullYear();

  // render inicial
  renderProducts(PRODUCTS);
  updateCartUI();

  // botões do carrossel
  nextBtn.addEventListener('click', ()=> scrollCarouselBy(280));
  prevBtn.addEventListener('click', ()=> scrollCarouselBy(-280));

  // busca
  searchInput.addEventListener('input', (e)=>{
    const filtered = filterProducts(e.target.value);
    renderProducts(filtered);
  });

  // abrir/fechar carrinho
  cartBtn.addEventListener('click', ()=>{
    cartEl.classList.toggle('open');
    const expanded = cartBtn.getAttribute('aria-expanded') === 'true';
    cartBtn.setAttribute('aria-expanded', String(!expanded));
    cartEl.setAttribute('aria-hidden', String(!cartEl.classList.contains('open')));
  });
  closeCartBtn.addEventListener('click', ()=>{
    cartEl.classList.remove('open');
    cartBtn.setAttribute('aria-expanded', 'false');
    cartEl.setAttribute('aria-hidden', 'true');
  });

  // checkout via whatsapp
  checkoutBtn.addEventListener('click', checkoutViaWhatsApp);

  // keyboard accessibility: setas para carrossel
  carousel.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowRight') scrollCarouselBy(280);
    if(e.key === 'ArrowLeft') scrollCarouselBy(-280);
  });
});
/* ========== TOAST (Item adicionado) ========== */
function mostrarToast(msg = "Item adicionado ao carrinho!") {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = msg;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

