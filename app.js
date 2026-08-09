/* ==========================================================================
   SABOR VENEZOLANO - APPLICATION LOGIC & SABOR-BOT ENGINE
   ========================================================================== */

// --- Default Store Configuration ---
const DEFAULT_CONFIG = {
    brandName: "SABOR VENEZOLANO",
    wpNumber: "56951780429",
    announcement: "🔥 ¡Haz tu pedido congelado y disfruta el auténtico sabor venezolano en casa! Envíos directos.",
    prices: {
        pastelitos30: 16990,
        tequenos20: 8990,
        tequenos24: 10490,
        tequenos50: 19990
    },
    botGreeting: "¡Hola! Soy **Sabor-Bot** 🥟✨ Tu experto personal en tequeños y pastelitos congelados venezolanos. ¿En qué puedo ayudarte hoy?",
    botCombo: "⭐ **Nuestra Recomendación de la Casa:**\nTe sugerimos combinar el **Pack 30 Pastelitos (10 Jamón y Queso + 10 Pollo + 10 Pizza)** con un **Pack 24 Tequeños Tradicionales**. ¡Es la combinación perfecta para 4-6 personas!",
    botPrep: "🔥 **Guía de Cocción Perfecta:**\n\n- **Airfryer:** Precalienta a 190°C, pincela los tequeños/pastelitos con una gota de aceite y cocina 8 a 10 min directo del congelador.\n- **Fritura:** Aceite bien caliente (180°C), freír congelados durante 4 a 6 min hasta dorar.",
    customQA: [
        { keyword: "despacho", answer: "🚚 Realizamos envíos congelados directos a tu domicilio en empaques térmicos para asegurar la máxima calidad." },
        { keyword: "delivery", answer: "🚚 Coordinamos la entrega por WhatsApp en el horario que más te acomode." },
        { keyword: "pago", answer: "💳 Aceptamos transferencias electrónicas y tarjetas mediante enlace directo de pago." }
    ]
};

// Application State
let appConfig = JSON.parse(localStorage.getItem('sabor_store_config')) || JSON.parse(JSON.stringify(DEFAULT_CONFIG));
let cart = JSON.parse(localStorage.getItem('sabor_cart')) || [];

// Pastelitos filling selection state (Max 30 units per pack)
let selectedFillings = {
    jamon_queso: 0,
    pollo: 0,
    pino: 0,
    pizza: 0,
    papa_queso: 0
};
const MAX_PASTELITOS = 30;

// Selected Tequeños size (default 20)
let selectedTequenosSize = 20;

// Initialize App on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    applyConfigToUI();
    updatePastelitosUI();
    renderCart();
    renderCustomQaListInAdmin();
});

/* ==========================================================================
   CONFIG & UI UPDATES
   ========================================================================== */
function applyConfigToUI() {
    // Brand Name
    const brandNameEl = document.getElementById('brandName');
    if (brandNameEl) brandNameEl.innerHTML = appConfig.brandName.replace(' ', ' <span class="highlight">') + '</span>';

    // WhatsApp display
    const wpDisplay = document.getElementById('displayWpNumber');
    if (wpDisplay) wpDisplay.innerText = '+' + appConfig.wpNumber;

    const wpLink = document.getElementById('directWpLink');
    if (wpLink) wpLink.href = `https://wa.me/${appConfig.wpNumber}?text=Hola!%20Quiero%20mas%20informacion%20sobre%20pastelitos%20y%20teque%C3%B1os%20congelados.`;

    const btnSendWp = document.getElementById('btnSendWhatsapp');
    if (btnSendWp) btnSendWp.innerHTML = `<i class="ri-whatsapp-line"></i> Enviar Pedido a WhatsApp (+${appConfig.wpNumber})`;

    // Announcement text
    const annText = document.getElementById('announcementText');
    if (annText) annText.innerText = appConfig.announcement;

    // Product Prices UI
    document.getElementById('pricePastelitosDisplay').innerText = formatMoney(appConfig.prices.pastelitos30);
    document.getElementById('priceTequenos20').innerText = formatMoney(appConfig.prices.tequenos20);
    document.getElementById('priceTequenos24').innerText = formatMoney(appConfig.prices.tequenos24);
    document.getElementById('priceTequenos50').innerText = formatMoney(appConfig.prices.tequenos50);

    // Selected tequeños price label
    selectTequenosSize(selectedTequenosSize);

    // Bot Greeting
    const botGreetingEl = document.getElementById('botGreetingMsg');
    if (botGreetingEl) botGreetingEl.innerHTML = parseMarkdownText(appConfig.botGreeting);

    // Fill Admin Inputs
    document.getElementById('cfgBrandName').value = appConfig.brandName;
    document.getElementById('cfgWpNumber').value = appConfig.wpNumber;
    document.getElementById('cfgAnnouncement').value = appConfig.announcement;
    document.getElementById('cfgPricePastelitos').value = appConfig.prices.pastelitos30;
    document.getElementById('cfgPriceTequenos20').value = appConfig.prices.tequenos20;
    document.getElementById('cfgPriceTequenos24').value = appConfig.prices.tequenos24;
    document.getElementById('cfgPriceTequenos50').value = appConfig.prices.tequenos50;
    document.getElementById('cfgBotGreeting').value = appConfig.botGreeting;
    document.getElementById('cfgBotCombo').value = appConfig.botCombo;
    document.getElementById('cfgBotPrep').value = appConfig.botPrep;
}

function formatMoney(amount) {
    return '$' + Number(amount).toLocaleString('es-CL');
}

function parseMarkdownText(text) {
    if (!text) return '';
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}

/* ==========================================================================
   PASTELITOS FILLINGS LOGIC
   ========================================================================== */
function getTotalFillingsCount() {
    return Object.values(selectedFillings).reduce((sum, qty) => sum + qty, 0);
}

function updateFillingQty(fillingKey, change) {
    const currentTotal = getTotalFillingsCount();
    const currentQty = selectedFillings[fillingKey] || 0;

    if (change > 0) {
        if (currentTotal + change <= MAX_PASTELITOS) {
            selectedFillings[fillingKey] = currentQty + change;
        } else {
            const allowed = MAX_PASTELITOS - currentTotal;
            if (allowed > 0) selectedFillings[fillingKey] = currentQty + allowed;
        }
    } else {
        selectedFillings[fillingKey] = Math.max(0, currentQty + change);
    }
    updatePastelitosUI();
}

function applyPreset(presetType) {
    if (presetType === 'mixto') {
        selectedFillings = {
            jamon_queso: 6,
            pollo: 6,
            pino: 6,
            pizza: 6,
            papa_queso: 6
        };
    } else if (presetType === 'clasico') {
        selectedFillings = {
            jamon_queso: 30,
            pollo: 0,
            pino: 0,
            pizza: 0,
            papa_queso: 0
        };
    }
    updatePastelitosUI();
}

function updatePastelitosUI() {
    for (const key in selectedFillings) {
        const qtyEl = document.getElementById(`qty_${key}`);
        if (qtyEl) qtyEl.innerText = selectedFillings[key];
    }
    const total = getTotalFillingsCount();
    const counterEl = document.getElementById('pastelitosRemaining');
    if (counterEl) {
        counterEl.innerHTML = `Seleccionados: <strong>${total} / ${MAX_PASTELITOS}</strong>`;
    }
}

/* ==========================================================================
   TEQUEÑOS SELECTION LOGIC
   ========================================================================== */
function selectTequenosSize(units) {
    selectedTequenosSize = Number(units);
    
    // Update Radio buttons active state
    document.querySelectorAll('.size-card').forEach(card => {
        if (Number(card.dataset.size) === selectedTequenosSize) {
            card.classList.add('active');
            card.querySelector('input').checked = true;
        } else {
            card.classList.remove('active');
        }
    });

    const priceKey = `tequenos${selectedTequenosSize}`;
    const price = appConfig.prices[priceKey] || 0;
    const priceDisplay = document.getElementById('selectedTequenosPrice');
    if (priceDisplay) priceDisplay.innerText = formatMoney(price);
}

/* ==========================================================================
   SHOPPING CART LOGIC
   ========================================================================== */
function addPastelitosToCart() {
    const total = getTotalFillingsCount();
    if (total !== MAX_PASTELITOS) {
        alert(`Por favor completa las ${MAX_PASTELITOS} unidades del pack (tienes ${total} seleccionadas).`);
        return;
    }

    const detailsStr = Object.entries(selectedFillings)
        .filter(([_, qty]) => qty > 0)
        .map(([key, qty]) => {
            const names = {
                jamon_queso: 'Jamón/Queso',
                pollo: 'Pollo',
                pino: 'Pino',
                pizza: 'Pizza',
                papa_queso: 'Papa con Queso'
            };
            return `${names[key]}: ${qty}`;
        }).join(', ');

    const item = {
        id: 'pastelitos_30_' + Date.now(),
        type: 'pastelitos',
        title: 'Pack 30 Pastelitos Venezolanos',
        details: detailsStr,
        price: appConfig.prices.pastelitos30,
        qty: 1
    };

    cart.push(item);
    saveCart();
    openCartDrawer();
}

function addTequenosToCart() {
    const priceKey = `tequenos${selectedTequenosSize}`;
    const price = appConfig.prices[priceKey] || 0;

    const item = {
        id: 'tequenos_' + selectedTequenosSize + '_' + Date.now(),
        type: 'tequenos',
        title: `Tequeños Tradicionales (${selectedTequenosSize} Unidades)`,
        details: 'Queso Criollo Blanco Congelado',
        price: price,
        qty: 1
    };

    cart.push(item);
    saveCart();
    openCartDrawer();
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
}

function saveCart() {
    localStorage.setItem('sabor_cart', JSON.stringify(cart));
    renderCart();
}

function renderCart() {
    const badge = document.getElementById('cartBadgeCount');
    const list = document.getElementById('cartItemsList');
    const emptyMsg = document.getElementById('emptyCartMsg');
    const subtotalEl = document.getElementById('cartSubtotal');

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (badge) badge.innerText = totalQty;

    let subtotal = 0;
    if (cart.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'block';
        if (list) list.innerHTML = '';
        if (list && emptyMsg) list.appendChild(emptyMsg);
    } else {
        if (emptyMsg) emptyMsg.style.display = 'none';
        list.innerHTML = '';

        cart.forEach(item => {
            subtotal += item.price * item.qty;
            const card = document.createElement('div');
            card.className = 'cart-item-card';
            card.innerHTML = `
                <div class="cart-item-header">
                    <span>${item.title}</span>
                </div>
                <div class="cart-item-details">${item.details}</div>
                <div class="cart-item-footer">
                    <span class="cart-item-price">${formatMoney(item.price)}</span>
                    <button type="button" class="remove-item-btn" onclick="removeFromCart('${item.id}')">
                        <i class="ri-delete-bin-line"></i> Eliminar
                    </button>
                </div>
            `;
            list.appendChild(card);
        });
    }

    if (subtotalEl) subtotalEl.innerText = formatMoney(subtotal);
}

function openCartDrawer() {
    document.getElementById('cartDrawerOverlay').classList.add('active');
    document.getElementById('cartDrawer').classList.add('active');
}

function closeCartDrawer() {
    document.getElementById('cartDrawerOverlay').classList.remove('active');
    document.getElementById('cartDrawer').classList.remove('active');
}

/* ==========================================================================
   WHATSAPP ORDER SENDER
   ========================================================================== */
function sendOrderToWhatsapp() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío. Agrega productos para enviar tu pedido.');
        return;
    }

    const name = document.getElementById('custName').value.trim() || 'Cliente';
    const address = document.getElementById('custAddress').value.trim() || 'Por coordinar';
    const notes = document.getElementById('custNotes').value.trim() || 'Sin notas';

    let orderText = `*¡Hola! Quiero realizar un pedido de congelados en ${appConfig.brandName}* 🥟🔥\n\n`;
    orderText += `👤 *Nombre:* ${name}\n`;
    orderText += `📍 *Dirección/Comuna:* ${address}\n`;
    orderText += `📝 *Notas:* ${notes}\n\n`;
    orderText += `📦 *DETALLE DEL PEDIDO:*\n`;

    let total = 0;
    cart.forEach((item, idx) => {
        orderText += `${idx + 1}. *${item.title}*\n   - Detalle: ${item.details}\n   - Precio: ${formatMoney(item.price)}\n`;
        total += item.price;
    });

    orderText += `\n💰 *TOTAL ESTIMADO:* ${formatMoney(total)}\n\n`;
    orderText += `Quedo atento a la confirmación para el envío. ¡Muchas gracias!`;

    const encodedMsg = encodeURIComponent(orderText);
    const waUrl = `https://wa.me/${appConfig.wpNumber}?text=${encodedMsg}`;
    window.open(waUrl, '_blank');
}

/* ==========================================================================
   SABOR-BOT INTERACTIVE ENGINE
   ========================================================================== */
function scrollToBot() {
    const botSection = document.getElementById('sabor-bot');
    if (botSection) botSection.scrollIntoView({ behavior: 'smooth' });
}

function handleBotKey(e) {
    if (e.key === 'Enter') sendUserBotMsg();
}

function sendQuickBotMsg(query) {
    const input = document.getElementById('botInputText');
    input.value = query;
    sendUserBotMsg();
}

function sendUserBotMsg() {
    const input = document.getElementById('botInputText');
    const query = input.value.trim();
    if (!query) return;

    appendChatMessage('user', query);
    input.value = '';

    // Show bot typing indicator
    setTimeout(() => {
        const botReply = generateBotResponse(query);
        appendChatMessage('bot', botReply);
    }, 600);
}

function appendChatMessage(sender, text) {
    const container = document.getElementById('botChatMessages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg msg-${sender}`;
    
    const avatar = sender === 'bot' ? '🤖' : '👤';
    const parsedText = parseMarkdownText(text);

    msgDiv.innerHTML = `
        <div class="msg-avatar">${avatar}</div>
        <div class="msg-bubble">
            <p>${parsedText}</p>
            <div class="msg-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        </div>
    `;

    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
}

function generateBotResponse(query) {
    const qLower = query.toLowerCase();

    // Check customizable keywords from appConfig
    for (const qa of appConfig.customQA) {
        if (qLower.includes(qa.keyword.toLowerCase())) {
            return qa.answer;
        }
    }

    // Default intent matching
    if (qLower.includes('sabores') || qLower.includes('rellenos') || qLower.includes('pastelito')) {
        return "🥟 **Rellenos de Pastelitos Disponibles (Pack 30u):**\n1. Jamón y Queso 🥓🧀\n2. Pollo Mechado Sazonado 🍗\n3. Pino (Carne Molida Especiada) 🥩\n4. Pizza (Queso & Orégano) 🍕\n5. Papa con Queso (Andino) 🥔🧀\n\n¡Puedes mezclarlos como quieras!";
    }

    if (qLower.includes('tequeño') || qLower.includes('queso') || qLower.includes('tamaño')) {
        return "🧀 **Tequeños Tradicionales de Queso Blanco:**\nTenemos 3 presentaciones congeladas:\n- Pack de **20 Unidades** ($8.990)\n- Pack de **24 Unidades** ($10.490)\n- Pack de **50 Unidades** ($19.990)\n\n¡Súper crujientes y con abundante queso!";
    }

    if (qLower.includes('airfryer') || qLower.includes('frito') || qLower.includes('cocinar') || qLower.includes('preparar')) {
        return appConfig.botPrep;
    }

    if (qLower.includes('combo') || qLower.includes('recomiendas') || qLower.includes('sugerencia')) {
        return appConfig.botCombo;
    }

    if (qLower.includes('whatsapp') || qLower.includes('pedir') || qLower.includes('comprar')) {
        return `📱 Puedes armar tu pedido seleccionando los productos arriba y haciendo clic en **"Enviar Pedido a WhatsApp"**, o escribiéndonos directamente al **+${appConfig.wpNumber}**.`;
    }

    return "🤖 Entendido. Puedes armar tu **Pack de 30 Pastelitos** combinando los 5 sabores (Jamón/Queso, Pollo, Pino, Pizza, Papa/Queso) o elegir tus **Tequeños de Queso (20, 24 o 50u)**. ¿Te gustaría agregar un pedido al carrito?";
}

/* ==========================================================================
   ADMIN & CUSTOMIZATION MODAL (Personalizable Internamente)
   ========================================================================== */
function openAdminModal() {
    document.getElementById('adminModalOverlay').classList.add('active');
}

function closeAdminModal() {
    document.getElementById('adminModalOverlay').classList.remove('active');
}

document.getElementById('openAdminBtn').addEventListener('click', openAdminModal);

function switchAdminTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

function addNewCustomQA() {
    const kwInput = document.getElementById('newQaKeyword');
    const ansInput = document.getElementById('newQaAnswer');
    const keyword = kwInput.value.trim();
    const answer = ansInput.value.trim();

    if (!keyword || !answer) {
        alert('Por favor ingresa tanto la palabra clave como la respuesta.');
        return;
    }

    appConfig.customQA.push({ keyword, answer });
    kwInput.value = '';
    ansInput.value = '';
    renderCustomQaListInAdmin();
}

function removeCustomQA(index) {
    appConfig.customQA.splice(index, 1);
    renderCustomQaListInAdmin();
}

function renderCustomQaListInAdmin() {
    const container = document.getElementById('customQaList');
    if (!container) return;

    container.innerHTML = '';
    appConfig.customQA.forEach((qa, idx) => {
        const item = document.createElement('div');
        item.className = 'qa-item-card';
        item.innerHTML = `
            <div class="qa-item-info">
                <strong>Keyword: "${qa.keyword}"</strong>
                <p>${qa.answer}</p>
            </div>
            <button type="button" class="remove-item-btn" onclick="removeCustomQA(${idx})">
                <i class="ri-delete-bin-line"></i>
            </button>
        `;
        container.appendChild(item);
    });
}

function saveAdminSettings() {
    appConfig.brandName = document.getElementById('cfgBrandName').value.trim() || DEFAULT_CONFIG.brandName;
    appConfig.wpNumber = document.getElementById('cfgWpNumber').value.trim().replace('+', '') || DEFAULT_CONFIG.wpNumber;
    appConfig.announcement = document.getElementById('cfgAnnouncement').value.trim() || DEFAULT_CONFIG.announcement;

    appConfig.prices.pastelitos30 = Number(document.getElementById('cfgPricePastelitos').value) || DEFAULT_CONFIG.prices.pastelitos30;
    appConfig.prices.tequenos20 = Number(document.getElementById('cfgPriceTequenos20').value) || DEFAULT_CONFIG.prices.tequenos20;
    appConfig.prices.tequenos24 = Number(document.getElementById('cfgPriceTequenos24').value) || DEFAULT_CONFIG.prices.tequenos24;
    appConfig.prices.tequenos50 = Number(document.getElementById('cfgPriceTequenos50').value) || DEFAULT_CONFIG.prices.tequenos50;

    appConfig.botGreeting = document.getElementById('cfgBotGreeting').value.trim() || DEFAULT_CONFIG.botGreeting;
    appConfig.botCombo = document.getElementById('cfgBotCombo').value.trim() || DEFAULT_CONFIG.botCombo;
    appConfig.botPrep = document.getElementById('cfgBotPrep').value.trim() || DEFAULT_CONFIG.botPrep;

    localStorage.setItem('sabor_store_config', JSON.stringify(appConfig));
    applyConfigToUI();
    closeAdminModal();
    alert('¡Configuración interna guardada con éxito! Sabor-Bot y la tienda se han actualizado.');
}

function resetConfigToDefault() {
    if (confirm('¿Seguro que deseas restaurar la configuración original?')) {
        appConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
        localStorage.removeItem('sabor_store_config');
        applyConfigToUI();
        renderCustomQaListInAdmin();
        alert('Configuración restaurada.');
    }
}
