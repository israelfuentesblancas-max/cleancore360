const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('cotizaciones');

let allClients = [];
let allProducts = [];
let currentItems = [];

async function init() {
    const [resC, resP] = await Promise.all([
        fetch('/api/clientes', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/productos', { headers: { 'Authorization': `Bearer ${token}` } })
    ]);
    allClients = await resC.json();
    allProducts = await resP.json();
    loadQuotes();
}

async function loadQuotes() {
    const res = await fetch('/api/cotizaciones', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    const body = document.getElementById('cotizacionesBody');
    body.innerHTML = '';
    data.forEach(c => {
        body.innerHTML += `
            <tr>
                <td><b style="color: #10b981">${c.folio}</b></td>
                <td>${new Date(c.fecha).toLocaleDateString()}</td>
                <td>${c.clienteNombre || 'Cliente General'}</td>
                <td><strong>$${c.total.toLocaleString()}</strong></td>
                <td><span class="status-pill status-${c.status.toLowerCase()}">${c.status}</span></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="action-btn" onclick="viewQuote(${c.id})" title="Ver/Imprimir">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#94a3b8" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

function createNewQuote() {
    currentItems = [];
    document.getElementById('quoteForm').reset();
    document.getElementById('modalTitle').innerText = 'Nueva Cotización';
    document.getElementById('folioDisplay').innerText = 'FOLIO: ---';
    document.getElementById('quoteDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('quoteItemsBody').innerHTML = '';
    document.getElementById('btnPrint').style.display = 'none';
    document.getElementById('btnPDF').style.display = 'none';
    document.getElementById('btnSave').style.display = 'block';
    calculateTotals();
    openModal();
}

async function viewQuote(id) {
    const res = await fetch(`/api/cotizaciones/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const c = await res.json();
    
    document.getElementById('modalTitle').innerText = 'Detalle de Cotización';
    document.getElementById('folioDisplay').innerText = `FOLIO: ${c.folio}`;
    document.getElementById('clientSearch').value = c.clienteNombre;
    document.getElementById('clientId').value = c.clienteId;
    document.getElementById('quoteDate').value = c.fecha.split('T')[0];
    document.getElementById('quoteStatus').value = c.status;
    document.getElementById('quoteNotes').value = c.notas || '';
    document.getElementById('globalDiscount').value = c.descuento;
    
    currentItems = c.detalles;
    renderItems();
    
    document.getElementById('btnPrint').style.display = 'block';
    document.getElementById('btnPDF').style.display = 'block';
    document.getElementById('btnSave').style.display = 'none';
    
    const modalButtons = document.querySelector('#quoteModal .modal-buttons');
    document.querySelectorAll('.status-action-btn').forEach(b => b.remove());

    if (c.status === 'Pendiente') {
        const btnAccept = document.createElement('button');
        btnAccept.type = 'button'; // IMPORTANTE
        btnAccept.className = 'status-action-btn';
        btnAccept.innerText = 'Aceptar / Convertir';
        btnAccept.style = 'background:#10b981; color:#064e3b; padding:12px 20px; border-radius:10px; border:none; cursor:pointer; font-weight:600;';
        btnAccept.onclick = () => updateStatus(id, 'Aceptada');
        
        const btnReject = document.createElement('button');
        btnReject.type = 'button'; // IMPORTANTE
        btnReject.className = 'status-action-btn';
        btnReject.innerText = 'Rechazar';
        btnReject.style = 'background:#ef4444; color:white; padding:12px 20px; border-radius:10px; border:none; cursor:pointer; font-weight:600;';
        btnReject.onclick = () => updateStatus(id, 'Rechazada');
        
        modalButtons.appendChild(btnAccept);
        modalButtons.appendChild(btnReject);
    }

    openModal();
}

async function updateStatus(id, newStatus) {
    if (!confirm(`¿Cambiar estado a ${newStatus}?`)) return;
    const res = await fetch(`/api/cotizaciones/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newStatus)
    });
    if (res.ok) {
        closeModal();
        loadQuotes();
    }
}

function selectClient(id, nombre) {
    document.getElementById('clientId').value = id;
    document.getElementById('clientSearch').value = nombre;
    document.getElementById('clientResults').style.display = 'none';
    document.getElementById('clientSelectorModal').style.display = 'none';
}

function openClientSelector() {
    document.getElementById('clientSelectorModal').style.display = 'flex';
    filterSelectorClients();
}

function filterSelectorClients() {
    const term = document.getElementById('selectorClientSearch').value.toLowerCase();
    const filtered = allClients.filter(c => c.nombre.toLowerCase().includes(term) || (c.rfc && c.rfc.toLowerCase().includes(term)));
    const body = document.getElementById('selectorClientsBody');
    body.innerHTML = '';
    filtered.forEach(c => {
        body.innerHTML += `
            <tr>
                <td><b>${c.nombre}</b></td>
                <td><small>${c.rfc || '-'}</small></td>
                <td><button type="button" class="btn-primary" style="padding:5px 10px; font-size:12px;" onclick="selectClient(${c.id}, '${c.nombre}')">Seleccionar</button></td>
            </tr>
        `;
    });
}

// Búsqueda de Productos
document.getElementById('prodSearch').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const results = document.getElementById('prodResults');
    if (term.length < 2) { results.style.display = 'none'; return; }
    const filtered = allProducts.filter(p => p.nombre.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term));
    results.innerHTML = filtered.map(p => `<div class="search-result-item" onclick="addItem(${p.id})">${p.nombre} <small style="color:#10b981">($${p.precioVenta})</small></div>`).join('');
    results.style.display = 'block';
});

function openProdSelector() {
    document.getElementById('prodSelectorModal').style.display = 'flex';
    filterSelectorProds();
}

function filterSelectorProds() {
    const term = document.getElementById('selectorProdSearch').value.toLowerCase();
    const filtered = allProducts.filter(p => p.nombre.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term));
    const body = document.getElementById('selectorProdsBody');
    body.innerHTML = '';
    filtered.forEach(p => {
        const img = p.imagen ? `<img src="${p.imagen}" style="width:50px; height:50px; object-fit:cover; border-radius:5px; cursor:zoom-in;" onclick="showImage('${p.imagen}', event)">` : '<div style="width:50px; height:50px; background:#1e293b; border-radius:5px;"></div>';
        body.innerHTML += `
            <tr>
                <td>${img}</td>
                <td><b>${p.nombre}</b></td>
                <td><small>${p.sku}</small></td>
                <td>$${p.precioVenta.toLocaleString()}</td>
                <td><button type="button" class="btn-primary" style="padding:5px 10px; font-size:12px;" onclick="addItem(${p.id}, true)">Añadir</button></td>
            </tr>
        `;
    });
}

function showImage(url, e) {
    if (e) e.stopPropagation();
    document.getElementById('lightboxImg').src = url;
    document.getElementById('imageLightbox').style.display = 'flex';
}

function addItem(id, fromSelector = false) {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;

    const existing = currentItems.find(x => x.productoId === id);
    if (existing) {
        existing.cantidad++;
        const sub = existing.precioUnitario * existing.cantidad;
        existing.montoDescuento = sub * (existing.descuento / 100);
        existing.total = sub - existing.montoDescuento;
    } else {
        currentItems.push({
            productoId: p.id,
            sku: p.sku,
            nombreProducto: p.nombre,
            imagen: p.imagen,
            cantidad: 1,
            precioUnitario: p.precioVenta || 0,
            descuento: 0, // Porcentaje
            montoDescuento: 0, // Dinero
            total: p.precioVenta || 0
        });
    }
    
    if (!fromSelector) {
        document.getElementById('prodSearch').value = '';
        document.getElementById('prodResults').style.display = 'none';
    }
    renderItems();
}

function renderItems() {
    const body = document.getElementById('quoteItemsBody');
    body.innerHTML = '';
    currentItems.forEach((item, index) => {
        const img = item.imagen ? `<img src="${item.imagen}" style="width:40px; height:40px; object-fit:cover; border-radius:8px; border:1px solid rgba(255,255,255,0.1); cursor:zoom-in;" onclick="showImage('${item.imagen}')">` : '<div style="width:40px; height:40px; background:rgba(255,255,255,0.05); border-radius:8px;"></div>';
        
        body.innerHTML += `
            <tr>
                <td>${img}</td>
                <td><small style="color:#64748b">${item.sku}</small></td>
                <td style="font-size:13px;">${item.nombreProducto}</td>
                <td><input type="number" value="${item.cantidad}" min="1" onchange="updateItem(${index}, 'cantidad', this.value)" style="margin:0; width:60px;"></td>
                <td>$${item.precioUnitario.toLocaleString()}</td>
                <td><input type="number" value="${item.descuento}" min="0" max="100" onchange="updateItem(${index}, 'descuento', this.value)" style="margin:0; width:60px;"></td>
                <td><input type="number" value="${(item.montoDescuento || 0).toFixed(2)}" onchange="updateItem(${index}, 'monto', this.value)" style="margin:0; width:80px;"></td>
                <td class="line-total">$${item.total.toLocaleString()}</td>
                <td class="remove-line"><button type="button" onclick="removeItem(${index})" style="background:none; border:none; cursor:pointer; color:#ef4444; font-size:18px;">✕</button></td>
            </tr>
        `;
    });
    calculateTotals();
}

function updateItem(index, field, value) {
    const item = currentItems[index];
    const val = parseFloat(value) || 0;
    
    if (field === 'cantidad') {
        item.cantidad = parseInt(value) || 1;
        const sub = item.precioUnitario * item.cantidad;
        item.montoDescuento = sub * (item.descuento / 100);
    } 
    else if (field === 'descuento') {
        item.descuento = val;
        const sub = item.precioUnitario * item.cantidad;
        item.montoDescuento = sub * (item.descuento / 100);
    } 
    else if (field === 'monto') {
        item.montoDescuento = val;
        const sub = item.precioUnitario * item.cantidad;
        item.descuento = sub > 0 ? (item.montoDescuento / sub) * 100 : 0;
    }
    
    const subTotal = item.precioUnitario * item.cantidad;
    item.total = subTotal - item.montoDescuento;
    renderItems();
}

function removeItem(index) {
    currentItems.splice(index, 1);
    renderItems();
}

function calculateTotals() {
    let subtotal = currentItems.reduce((acc, item) => acc + item.total, 0);
    const globalDisc = parseFloat(document.getElementById('globalDiscount').value) || 0;
    const subtotalConDesc = subtotal - (subtotal * (globalDisc / 100));
    const iva = subtotalConDesc * 0.16;
    const total = subtotalConDesc + iva;
    document.getElementById('subtotalLabel').innerText = `$${subtotalConDesc.toLocaleString()}`;
    document.getElementById('ivaLabel').innerText = `$${iva.toLocaleString()}`;
    document.getElementById('totalLabel').innerText = `$${total.toLocaleString()}`;
}

document.getElementById('quoteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (currentItems.length === 0) { alert('Añade al menos un producto'); return; }
    
    const btnSave = document.getElementById('btnSave');
    btnSave.disabled = true;
    btnSave.innerText = 'Guardando...';

    try {
        const data = {
            clienteId: document.getElementById('clientId').value ? parseInt(document.getElementById('clientId').value) : null,
            descuento: parseFloat(document.getElementById('globalDiscount').value) || 0,
            total: parseFloat(document.getElementById('totalLabel').innerText.replace('$', '').replace(/,/g, '')),
            status: document.getElementById('quoteStatus').value,
            notas: document.getElementById('quoteNotes').value,
            detalles: currentItems
        };
        const res = await fetch('/api/cotizaciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            const result = await res.json();
            alert(`Cotización guardada con éxito. Folio: ${result.folio}`);
            closeModal();
            loadQuotes();
        } else {
            alert('Error al guardar la cotización');
        }
    } catch (err) {
        console.error(err);
    } finally {
        btnSave.disabled = false;
        btnSave.innerText = 'Guardar Cotización';
    }
});

function openModal() { document.getElementById('quoteModal').style.display = 'flex'; }
function closeModal() { document.getElementById('quoteModal').style.display = 'none'; }
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
        document.getElementById('clientResults').style.display = 'none';
        document.getElementById('prodResults').style.display = 'none';
    }
});
async function generatePDF() {
    const element = document.querySelector('#quoteModal .modal-content');
    const folio = document.getElementById('folioDisplay').innerText.replace('FOLIO: ', '');
    
    // 1. Guardar estado original
    const originalStyle = element.style.cssText;
    const inputs = element.querySelectorAll('input, select, textarea');
    const inputStates = Array.from(inputs).map(i => ({ el: i, parent: i.parentNode, next: i.nextSibling, val: i.value }));

    // 2. Preparar para el PDF (Estilos de impresión)
    element.style.width = '750px';
    element.style.minWidth = '750px';
    element.style.background = 'white';
    element.style.color = 'black';
    element.style.padding = '40px';
    element.style.position = 'relative';
    element.style.top = '0';
    element.style.left = '0';
    element.style.transform = 'none';
    element.style.boxShadow = 'none';
    element.style.borderRadius = '0';
    element.style.backdropFilter = 'none';

    // 3. Reemplazar inputs por texto (para que se vean los valores)
    inputStates.forEach(state => {
        const span = document.createElement('span');
        span.innerText = state.val || '---';
        span.className = 'pdf-text-replacement';
        span.style.display = 'inline-block';
        span.style.padding = '5px';
        span.style.borderBottom = '1px solid #eee';
        span.style.minWidth = '50px';
        state.el.style.display = 'none';
        state.parent.insertBefore(span, state.el);
    });

    // 4. Ocultar botones e interfaces
    const toHide = element.querySelectorAll('.modal-buttons, .search-container, .remove-line, button[onclick*="openProdSelector"]');
    toHide.forEach(el => el.style.display = 'none');

    const opt = {
        margin: 10,
        filename: `Cotizacion_${folio}.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { 
            scale: 2, 
            useCORS: true, 
            backgroundColor: '#ffffff',
            width: 750,
            windowWidth: 750,
            scrollY: 0,
            scrollX: 0
        },
        jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' }
    };

    // 5. Generar
    try {
        await html2pdf().set(opt).from(element).save();
    } catch (err) {
        console.error('Error generando PDF:', err);
    } finally {
        // 6. Restaurar todo
        element.style.cssText = originalStyle;
        toHide.forEach(el => el.style.display = '');
        element.querySelectorAll('.pdf-text-replacement').forEach(el => el.remove());
        inputStates.forEach(state => state.el.style.display = '');
    }
}

function printQuote() {
    document.body.classList.add('printing-quote');
    window.print();
    // No quitamos la clase inmediatamente para dar tiempo al diálogo de impresión
    setTimeout(() => {
        document.body.classList.remove('printing-quote');
    }, 1000);
}

// Escuchar evento de cancelación de impresión (si es posible)
window.onafterprint = () => {
    document.body.classList.remove('printing-quote');
};

init();

