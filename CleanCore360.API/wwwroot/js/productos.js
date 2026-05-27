const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('productos');

// Verificar perfil de usuario para protección de precios
let currentUserProfileId = 0;
async function checkUserProfile() {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.nameid || payload.id;
        const res = await fetch(`/api/usuarios/${userId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const user = await res.json();
        currentUserProfileId = user.idPerfil;
        
        // Si no es Administrador (idPerfil !== 1), bloquear la edición manual de los campos de precio
        if (currentUserProfileId !== 1) {
            document.getElementById('precioVenta').readOnly = true;
            document.getElementById('precioMayoreo').readOnly = true;
            document.getElementById('precioDistribuidor').readOnly = true;
            
            // Mostrar candados
            document.getElementById('lockPrecioVenta').style.display = 'inline';
            document.getElementById('lockPrecioMayoreo').style.display = 'inline';
            document.getElementById('lockPrecioDistribuidor').style.display = 'inline';

            // Cambiar estilos visuales a deshabilitados
            ['precioVenta', 'precioMayoreo', 'precioDistribuidor'].forEach(id => {
                const el = document.getElementById(id);
                el.style.background = '#f1f5f9';
                el.style.color = '#64748b';
                el.style.cursor = 'not-allowed';
            });
        }
    } catch (err) {
        console.error('Error al verificar perfil de usuario:', err);
    }
}
checkUserProfile();

// ─── Carga de imagen ────────────────────────────────────────────────────────
async function handleImageUpload(input) {
    const file = input.files[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowed.includes(file.type)) {
        alert('Formato no permitido. Use JPG, PNG, GIF o WEBP.');
        input.value = '';
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert('El archivo excede el límite de 5 MB.');
        input.value = '';
        return;
    }

    // Mostrar indicador de carga
    document.getElementById('imagenPlaceholder').style.display = 'none';
    document.getElementById('imagenPreview').style.display = 'none';
    document.getElementById('imagenUploadingIndicator').style.display = 'block';

    try {
        const formData = new FormData();
        formData.append('archivo', file);

        const res = await fetch('/api/productos/upload-imagen', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (!res.ok) {
            const err = await res.text();
            alert('Error al subir imagen: ' + err);
            resetImageUpload();
            return;
        }

        const { url } = await res.json();
        document.getElementById('imagen').value = url;
        document.getElementById('imagenFileName').innerText = file.name;

        // Mostrar preview
        const preview = document.getElementById('imagenPreview');
        preview.src = url;
        preview.style.display = 'block';
        document.getElementById('imagenUploadingIndicator').style.display = 'none';
    } catch (err) {
        console.error(err);
        alert('Error de conexión al subir la imagen.');
        resetImageUpload();
    }
}

function resetImageUpload() {
    document.getElementById('imagen').value = '';
    document.getElementById('imagenFile').value = '';
    document.getElementById('imagenFileName').innerText = '';
    document.getElementById('imagenPreview').style.display = 'none';
    document.getElementById('imagenPreview').src = '';
    document.getElementById('imagenPlaceholder').style.display = 'block';
    document.getElementById('imagenUploadingIndicator').style.display = 'none';
}
// ────────────────────────────────────────────────────────────────────────────

async function loadProducts() {
    try {
        const response = await fetch('/api/productos', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const productos = await response.json();
        const body = document.getElementById('productosBody');
        body.innerHTML = '';
        productos.forEach(p => {
            const rowOpacity = p.activo ? '1' : '0.5';
            const imgCell = p.imagen
                ? `<a href="${p.imagen}" target="_blank" title="Ver imagen completa">
                       <img src="${p.imagen}" alt="${p.nombre}"
                            style="width:48px; height:48px; object-fit:cover; border-radius:8px;
                                   border:1px solid rgba(99,102,241,0.3); display:block;
                                   transition: transform 0.2s, box-shadow 0.2s;"
                            onmouseover="this.style.transform='scale(1.15)';this.style.boxShadow='0 4px 16px rgba(99,102,241,0.4)'"
                            onmouseout="this.style.transform='scale(1)';this.style.boxShadow='none'"
                            onerror="this.parentElement.innerHTML=noImgHtml()">
                   </a>`
                : `<div style="width:48px;height:48px;border-radius:8px;background:rgba(99,102,241,0.07);
                               border:1px dashed rgba(99,102,241,0.25);display:flex;
                               align-items:center;justify-content:center;">
                       <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6366f1" stroke-width="1.5" opacity="0.5">
                           <rect x="3" y="3" width="18" height="18" rx="2"/>
                           <circle cx="8.5" cy="8.5" r="1.5"/>
                           <path d="M21 15l-5-5L5 21"/>
                       </svg>
                   </div>`;
            body.innerHTML += `
                <tr style="opacity: ${rowOpacity}">
                    <td style="padding: 8px;">${imgCell}</td>
                    <td><span style="color: #10b981; font-weight: 600">${p.sku}</span></td>
                    <td>${p.nombre}</td>
                    <td>${p.grupo || '-'} / ${p.familia || '-'}</td>
                    <td>${p.unidad}</td>
                    <td>
                        <span class="status-badge" style="background: ${p.activo ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${p.activo ? '#10b981' : '#ef4444'}; border: 1px solid ${p.activo ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}">
                            ${p.activo ? 'Activo' : 'Inactivo'}
                        </span>
                    </td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn history" onclick="openCostModal(${p.id}, '${p.nombre}')" title="Costos e Historial">
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.407 2.63 1m-2.63-1V7m0 1c-1.11 0-2.08.407-2.63 1m2.63-1v1m-4 6V4a2 2 0 00-2-2H4a2 2 0 00-2 2v16a2 2 0 002 2h16a2 2 0 002-2V10a2 2 0 00-2-2h-4"/></svg>
                            </button>
                            <button class="action-btn edit" onclick="editProduct(${p.id})" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteProduct(${p.id})" title="Eliminar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (error) { console.error('Error:', error); }
}

async function editProduct(id) {
    const res = await fetch(`/api/productos/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const p = await res.json();
    
    document.getElementById('productId').value = p.id;
    document.getElementById('sku').value = p.sku;
    document.getElementById('codigoBarras').value = p.codigoBarras || '';
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('unidad').value = p.unidad;
    document.getElementById('idGrupo').value = p.idGrupo || '';
    await loadFamilies(); // Load families for this group
    document.getElementById('idFamilia').value = p.idFamilia || '';
    document.getElementById('activo').value = p.activo.toString();
    document.getElementById('descripcion').value = p.descripcion || '';
    document.getElementById('presentaciones').value = p.presentaciones || '';

    // Asignar precios
    document.getElementById('precioVenta').value = p.precioVenta || '0.00';
    document.getElementById('precioMayoreo').value = p.precioMayoreo !== null && p.precioMayoreo !== undefined ? p.precioMayoreo : '';
    document.getElementById('precioDistribuidor').value = p.precioDistribuidor !== null && p.precioDistribuidor !== undefined ? p.precioDistribuidor : '';

    // Actualizar zona de imagen
    resetImageUpload();
    if (p.imagen) {
        document.getElementById('imagen').value = p.imagen;
        const preview = document.getElementById('imagenPreview');
        preview.src = p.imagen;
        preview.style.display = 'block';
        document.getElementById('imagenPlaceholder').style.display = 'none';
        document.getElementById('imagenFileName').innerText = p.imagen.split('/').pop();
    }

    document.getElementById('modalTitle').innerText = 'Editar Producto';
    document.getElementById('productModal').style.display = 'flex';
}

async function deleteProduct(id) {
    if (!confirm('¿Está seguro de eliminar este producto?')) return;
    
    const res = await fetch(`/api/productos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
        loadProducts();
    } else {
        const error = await res.text();
        alert(error || 'No se pudo eliminar el producto.');
    }
}

async function loadGroups() {
    const res = await fetch('/api/catalogos/grupos', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const grupos = await res.json();
    const select = document.getElementById('idGrupo');
    grupos.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.innerText = g.nombre;
        select.appendChild(opt);
    });
}

async function loadFamilies() {
    const groupId = document.getElementById('idGrupo').value;
    const select = document.getElementById('idFamilia');
    select.innerHTML = '<option value="">Seleccione Familia...</option>';
    
    if (!groupId) return;
    
    const res = await fetch(`/api/catalogos/familias/${groupId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const familias = await res.json();
    familias.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.innerText = f.nombre;
        select.appendChild(opt);
    });
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('productId').value;
    
    // Obtener valores de precios
    const valPrecioVenta = parseFloat(document.getElementById('precioVenta').value) || 0;
    const rawPrecioMayoreo = document.getElementById('precioMayoreo').value;
    const valPrecioMayoreo = rawPrecioMayoreo !== "" ? parseFloat(rawPrecioMayoreo) : null;
    const rawPrecioDistribuidor = document.getElementById('precioDistribuidor').value;
    const valPrecioDistribuidor = rawPrecioDistribuidor !== "" ? parseFloat(rawPrecioDistribuidor) : null;

    const data = {
        id: id ? parseInt(id) : 0,
        sku: document.getElementById('sku').value,
        codigoBarras: document.getElementById('codigoBarras').value,
        nombre: document.getElementById('nombre').value,
        unidad: document.getElementById('unidad').value,
        idGrupo: parseInt(document.getElementById('idGrupo').value),
        idFamilia: parseInt(document.getElementById('idFamilia').value),
        imagen: document.getElementById('imagen').value,
        activo: document.getElementById('activo').value === 'true',
        descripcion: document.getElementById('descripcion').value,
        presentaciones: document.getElementById('presentaciones').value,
        precioVenta: valPrecioVenta,
        precioMayoreo: valPrecioMayoreo,
        precioDistribuidor: valPrecioDistribuidor,
        fechaAlta: new Date().toISOString()
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/productos/${id}` : '/api/productos';

    const res = await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        closeModal();
        loadProducts();
    } else {
        const error = await res.text();
        alert(error || 'Error al guardar el producto.');
    }
});

function openModal() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    
    // Resetear precios
    document.getElementById('precioVenta').value = '';
    document.getElementById('precioMayoreo').value = '';
    document.getElementById('precioDistribuidor').value = '';
    
    resetImageUpload();
    document.getElementById('modalTitle').innerText = 'Nuevo Producto';
    document.getElementById('productModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('productModal').style.display = 'none';
}

async function loadUnits() {
    const res = await fetch('/api/catalogos/unidades', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const unidades = await res.json();
    const select = document.getElementById('unidad');
    unidades.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.nombre; // Storing the name as string as currently implemented in the DB
        opt.innerText = u.nombre;
        select.appendChild(opt);
    });
}

async function openCostModal(id, name) {
    document.getElementById('costProductId').value = id;
    document.getElementById('costProductName').innerText = name;
    document.getElementById('costModal').style.display = 'flex';
    loadCostHistory(id);
    loadSuppliersForCost();
}

async function loadSuppliersForCost() {
    const res = await fetch('/api/proveedores', { headers: { 'Authorization': `Bearer ${token}` } });
    const suppliers = await res.json();
    const select = document.getElementById('costProveedorId');
    select.innerHTML = '<option value="">Seleccione Proveedor...</option>';
    suppliers.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.innerText = s.nombre;
        select.appendChild(opt);
    });
}

async function loadCostHistory(productId) {
    const res = await fetch(`/api/productos/${productId}/costos`, { headers: { 'Authorization': `Bearer ${token}` } });
    const history = await res.json();
    const body = document.getElementById('costHistoryBody');
    body.innerHTML = '';
    history.forEach(c => {
        body.innerHTML += `
            <tr>
                <td>${new Date(c.fecha).toLocaleDateString()}</td>
                <td>${c.proveedorNombre}</td>
                <td style="color: #f59e0b; font-weight: 600">$${c.costo.toFixed(4)}</td>
                <td style="font-size: 11px; color: #94a3b8">${c.usuarioNombre || 'Sistema'}</td>
                <td>
                    <div style="display: flex; gap: 5px;">
                        <button class="action-btn edit" style="width: 28px; height: 28px;" onclick="editCosto(${c.id}, ${c.proveedorId}, ${c.costo})" title="Editar">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="action-btn delete" style="width: 28px; height: 28px;" onclick="deleteCosto(${c.id}, ${productId})" title="Eliminar">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

function editCosto(id, proveedorId, costo) {
    document.getElementById('costRecordId').value = id;
    document.getElementById('costProveedorId').value = proveedorId;
    document.getElementById('costAmount').value = costo;
    document.getElementById('btnSaveCosto').innerText = 'Actualizar';
}

async function deleteCosto(id, productId) {
    if (!confirm('¿Eliminar este registro de costo?')) return;
    const res = await fetch(`/api/productos/costos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) loadCostHistory(productId);
}

document.getElementById('costForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const productId = parseInt(document.getElementById('costProductId').value);
    const recordId = document.getElementById('costRecordId').value;
    const data = {
        id: recordId ? parseInt(recordId) : 0,
        productoId: productId,
        proveedorId: parseInt(document.getElementById('costProveedorId').value),
        costo: parseFloat(document.getElementById('costAmount').value)
    };

    const method = recordId ? 'PUT' : 'POST';
    const url = recordId ? `/api/productos/costos/${recordId}` : '/api/productos/costos';

    const res = await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        document.getElementById('costAmount').value = '';
        document.getElementById('costRecordId').value = '';
        document.getElementById('btnSaveCosto').innerText = 'Registrar';
        loadCostHistory(productId);
    }
});

// ─── Carga Masiva (Excel / CSV) Lógica ────────────────────────────────────────
let bulkGroups = [];
let bulkFamilies = [];
let bulkUnits = [];
let bulkSuppliers = [];
let bulkParsedProducts = [];

let marginTienda = 100;
let marginMayoreo = 50;
let marginDistribuidor = 30;

async function loadCatalogsForBulk() {
    try {
        // Cargar márgenes configurables
        const configRes = await fetch('/api/configuraciones', { headers: { 'Authorization': `Bearer ${token}` } });
        if (configRes.ok) {
            const configs = await configRes.json();
            const mt = configs.find(c => c.clave === 'MargenTienda');
            const mm = configs.find(c => c.clave === 'MargenMayoreo');
            const md = configs.find(c => c.clave === 'MargenDistribuidor');
            if (mt) marginTienda = parseFloat(mt.valor);
            if (mm) marginMayoreo = parseFloat(mm.valor);
            if (md) marginDistribuidor = parseFloat(md.valor);
        }

        // Cargar Grupos
        const groupsRes = await fetch('/api/catalogos/grupos', { headers: { 'Authorization': `Bearer ${token}` } });
        bulkGroups = await groupsRes.json();

        // Cargar Familias (todas: idGrupo = 0)
        const familiesRes = await fetch('/api/catalogos/familias/0', { headers: { 'Authorization': `Bearer ${token}` } });
        bulkFamilies = await familiesRes.json();

        // Cargar Unidades
        const unitsRes = await fetch('/api/catalogos/unidades', { headers: { 'Authorization': `Bearer ${token}` } });
        bulkUnits = await unitsRes.json();

        // Cargar Proveedores
        const suppliersRes = await fetch('/api/proveedores', { headers: { 'Authorization': `Bearer ${token}` } });
        bulkSuppliers = await suppliersRes.json();
    } catch (err) {
        console.error('Error al cargar catálogos para carga masiva:', err);
    }
}

function openBulkModal() {
    clearBulkFile();
    document.getElementById('bulkImportModal').style.display = 'flex';
    loadCatalogsForBulk();
}

function closeBulkModal() {
    document.getElementById('bulkImportModal').style.display = 'none';
}

function clearBulkFile() {
    document.getElementById('bulkFile').value = '';
    document.getElementById('bulkFileName').innerText = '-';
    document.getElementById('bulkFileSize').innerText = '(0 KB)';
    document.getElementById('bulkFileDetails').style.display = 'none';
    document.getElementById('bulkPreviewContainer').style.display = 'none';
    document.getElementById('bulkPreviewBody').innerHTML = '';
    
    const btnConfirm = document.getElementById('btnConfirmBulk');
    btnConfirm.disabled = true;
    btnConfirm.style.opacity = '0.5';
    btnConfirm.style.cursor = 'not-allowed';
    
    document.getElementById('bulkConfirmCountLabel').innerText = '0';
    bulkParsedProducts = [];
}

// Soporte de drag and drop en la zona
setTimeout(() => {
    const dropZone = document.getElementById('bulkDropZone');
    if (dropZone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.style.borderColor = 'rgba(99,102,241,1)';
                dropZone.style.background = 'rgba(99,102,241,0.08)';
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.style.borderColor = 'rgba(99,102,241,0.4)';
                dropZone.style.background = 'rgba(99,102,241,0.02)';
            }, false);
        });

        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length) {
                const input = document.getElementById('bulkFile');
                input.files = files;
                handleBulkFileSelect(input);
            }
        }, false);
    }
}, 500);

function handleBulkFileSelect(input) {
    const file = input.files[0];
    if (!file) return;

    // Mostrar detalles de archivo
    document.getElementById('bulkFileName').innerText = file.name;
    document.getElementById('bulkFileSize').innerText = `(${(file.size / 1024).toFixed(1)} KB)`;
    document.getElementById('bulkFileDetails').style.display = 'flex';

    processExcelFile(file);
}

function processExcelFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Obtener primera hoja
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            
            // Convertir a array de objetos JSON
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
            
            if (rows.length < 2) {
                alert('El archivo no contiene filas de datos.');
                clearBulkFile();
                return;
            }

            // Mapear encabezados a columnas
            const headers = rows[0].map(h => String(h).trim().toLowerCase());
            
            // Buscar índices de las columnas
            const idxSku = headers.findIndex(h => h.includes('sku'));
            const idxBarras = headers.findIndex(h => h.includes('barras') || h.includes('bar'));
            const idxNombre = headers.findIndex(h => h.includes('nombre') || h.includes('nom'));
            const idxUnidad = headers.findIndex(h => h.includes('unidad') || h.includes('uni'));
            const idxPrecio = headers.findIndex(h => h.includes('tienda') || h.includes('venta') || h.includes('precio v') || h.includes('precio t'));
            const idxPrecioMayoreo = headers.findIndex(h => h.includes('mayoreo') || h.includes('precio m'));
            const idxPrecioDistribuidor = headers.findIndex(h => h.includes('distribuidor') || h.includes('precio d') || h.includes('dist'));
            const idxCosto = headers.findIndex(h => h.includes('costo') || h.includes('cos'));
            const idxProveedor = headers.findIndex(h => h.includes('proveedor') || h.includes('prov'));
            const idxGrupo = headers.findIndex(h => h.includes('grupo') || h.includes('grup'));
            const idxFamilia = headers.findIndex(h => h.includes('familia') || h.includes('fam'));
            const idxDescripcion = headers.findIndex(h => h.includes('descrip') || h.includes('det'));
            const idxPresentaciones = headers.findIndex(h => h.includes('present') || h.includes('pres'));

            if (idxSku === -1 || idxNombre === -1 || idxUnidad === -1) {
                alert('Faltan columnas obligatorias. El archivo debe contener al menos las columnas "SKU", "Nombre" y "Unidad".');
                clearBulkFile();
                return;
            }

            bulkParsedProducts = [];
            let validosCount = 0;
            let erroresCount = 0;

            // Procesar cada fila de datos (empezando en index 1)
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i];
                // Si la fila está totalmente vacía, la omitimos
                if (row.every(cell => String(cell).trim() === "")) continue;

                const errors = [];
                
                // Extraer valores
                const rawSku = idxSku !== -1 ? String(row[idxSku] || "").trim() : "";
                const rawBarras = idxBarras !== -1 ? String(row[idxBarras] || "").trim() : "";
                const rawNombre = idxNombre !== -1 ? String(row[idxNombre] || "").trim() : "";
                const rawUnidad = idxUnidad !== -1 ? String(row[idxUnidad] || "").trim() : "";
                const rawPrecio = idxPrecio !== -1 ? String(row[idxPrecio] || "").trim() : "";
                const rawPrecioMayoreo = idxPrecioMayoreo !== -1 ? String(row[idxPrecioMayoreo] || "").trim() : "";
                const rawPrecioDistribuidor = idxPrecioDistribuidor !== -1 ? String(row[idxPrecioDistribuidor] || "").trim() : "";
                const rawCosto = idxCosto !== -1 ? String(row[idxCosto] || "").trim() : "";
                const rawProveedor = idxProveedor !== -1 ? String(row[idxProveedor] || "").trim() : "";
                const rawGrupo = idxGrupo !== -1 ? String(row[idxGrupo] || "").trim() : "";
                const rawFamilia = idxFamilia !== -1 ? String(row[idxFamilia] || "").trim() : "";
                const rawDescripcion = idxDescripcion !== -1 ? String(row[idxDescripcion] || "").trim() : "";
                const rawPresentaciones = idxPresentaciones !== -1 ? String(row[idxPresentaciones] || "").trim() : "";

                // Validaciones obligatorias
                if (!rawSku) {
                    errors.push('SKU es obligatorio');
                }
                if (!rawNombre) {
                    errors.push('Nombre es obligatorio');
                }
                if (!rawUnidad) {
                    errors.push('Unidad es obligatoria');
                }

                // Validar Unidad de Medida contra catálogo
                let matchedUnit = bulkUnits.find(u => u.nombre.trim().toLowerCase() === rawUnidad.toLowerCase());
                if (rawUnidad && !matchedUnit) {
                    errors.push(`Unidad '${rawUnidad}' no válida`);
                }

                // Validar Costo si se ingresa
                let costoVal = null;
                if (rawCosto) {
                    costoVal = parseFloat(rawCosto.replace('$', '').replace(/,/g, ''));
                    if (isNaN(costoVal) || costoVal < 0) {
                        errors.push('Costo debe ser un número válido >= 0');
                    }
                }

                // Validar Proveedor si se ingresa
                let matchedSupplier = null;
                if (rawProveedor) {
                    matchedSupplier = bulkSuppliers.find(s => s.nombre.trim().toLowerCase() === rawProveedor.toLowerCase());
                    if (!matchedSupplier) {
                        errors.push(`Proveedor '${rawProveedor}' no existe`);
                    }
                }
                if (costoVal > 0 && !rawProveedor) {
                    errors.push('Si especificas Costo, debes indicar un Proveedor válido');
                }

                // Validar Precio Venta (Tienda)
                let precioVenta = rawPrecio !== "" ? parseFloat(rawPrecio.replace('$', '').replace(/,/g, '')) : 0;
                if (rawPrecio && (isNaN(precioVenta) || precioVenta < 0)) {
                    errors.push('Precio Tienda debe ser número válido >= 0');
                }

                // Validar Precio Mayoreo
                let precioMayoreo = rawPrecioMayoreo !== "" ? parseFloat(rawPrecioMayoreo.replace('$', '').replace(/,/g, '')) : null;
                if (rawPrecioMayoreo && (isNaN(precioMayoreo) || precioMayoreo < 0)) {
                    errors.push('Precio Mayoreo debe ser número válido >= 0');
                }

                // Validar Precio Distribuidor
                let precioDistribuidor = rawPrecioDistribuidor !== "" ? parseFloat(rawPrecioDistribuidor.replace('$', '').replace(/,/g, '')) : null;
                if (rawPrecioDistribuidor && (isNaN(precioDistribuidor) || precioDistribuidor < 0)) {
                    errors.push('Precio Distribuidor debe ser número válido >= 0');
                }

                // Automatización en Vista Previa si no se definen los precios pero sí el costo
                if (costoVal !== null && !isNaN(costoVal) && costoVal > 0) {
                    if (precioVenta === 0) precioVenta = costoVal * (1 + marginTienda / 100);
                    if (precioMayoreo === null) precioMayoreo = costoVal * (1 + marginMayoreo / 100);
                    if (precioDistribuidor === null) precioDistribuidor = costoVal * (1 + marginDistribuidor / 100);
                }

                // Validar Grupo contra catálogo
                let matchedGroup = null;
                if (rawGrupo) {
                    matchedGroup = bulkGroups.find(g => g.nombre.trim().toLowerCase() === rawGrupo.toLowerCase());
                    if (!matchedGroup) {
                        errors.push(`Grupo '${rawGrupo}' no existe`);
                    }
                }

                // Validar Familia contra catálogo
                let matchedFamily = null;
                if (rawFamilia) {
                    if (matchedGroup) {
                        matchedFamily = bulkFamilies.find(f => 
                            f.nombre.trim().toLowerCase() === rawFamilia.toLowerCase() && 
                            f.idGrupo === matchedGroup.id
                        );
                        if (!matchedFamily) {
                            errors.push(`Familia '${rawFamilia}' no pertenece al grupo '${rawGrupo}'`);
                        }
                    } else {
                        errors.push(`No se puede validar familia sin un grupo válido`);
                    }
                }

                const isValid = errors.length === 0;
                if (isValid) validosCount++;
                else erroresCount++;

                bulkParsedProducts.push({
                    sku: rawSku,
                    codigoBarras: rawBarras,
                    nombre: rawNombre,
                    unidad: matchedUnit ? matchedUnit.nombre : rawUnidad,
                    precioVenta: precioVenta,
                    precioMayoreo: precioMayoreo,
                    precioDistribuidor: precioDistribuidor,
                    costo: costoVal,
                    proveedorId: matchedSupplier ? matchedSupplier.id : null,
                    proveedorNombre: rawProveedor,
                    idGrupo: matchedGroup ? matchedGroup.id : null,
                    idFamilia: matchedFamily ? matchedFamily.id : null,
                    grupoNombre: rawGrupo,
                    familiaNombre: rawFamilia,
                    descripcion: rawDescripcion,
                    presentaciones: rawPresentaciones,
                    activo: true,
                    // UI properties
                    excelRow: i + 1,
                    isValid: isValid,
                    errors: errors
                });
            }

            // Actualizar etiquetas en UI
            document.getElementById('bulkCountLabel').innerText = bulkParsedProducts.length;
            document.getElementById('bulkValidosCount').innerText = validosCount;
            document.getElementById('bulkErroresCount').innerText = erroresCount;
            document.getElementById('bulkConfirmCountLabel').innerText = validosCount;

            // Renderizar vista previa
            renderBulkPreview();

            // Configurar botón Confirmar
            const btnConfirm = document.getElementById('btnConfirmBulk');
            if (validosCount > 0) {
                btnConfirm.disabled = false;
                btnConfirm.style.opacity = '1';
                btnConfirm.style.cursor = 'pointer';
            } else {
                btnConfirm.disabled = true;
                btnConfirm.style.opacity = '0.5';
                btnConfirm.style.cursor = 'not-allowed';
            }

            document.getElementById('bulkPreviewContainer').style.display = 'block';

        } catch (error) {
            console.error('Error al parsear Excel:', error);
            alert('Error al leer el archivo. Asegúrese de que sea un archivo de Excel válido y que no esté dañado.');
            clearBulkFile();
        }
    };
    reader.readAsArrayBuffer(file);
}

function renderBulkPreview() {
    const tbody = document.getElementById('bulkPreviewBody');
    tbody.innerHTML = '';

    bulkParsedProducts.forEach(p => {
        const rowBg = p.isValid ? 'rgba(16,185,129,0.02)' : 'rgba(239,68,68,0.03)';
        const rowBorder = p.isValid ? 'none' : '1px solid rgba(239,68,68,0.15)';
        
        let statusBadge = '';
        if (p.isValid) {
            statusBadge = `<span class="status-badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2);">🟢 Listo</span>`;
        } else {
            statusBadge = `<span class="status-badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); font-size: 11px;" title="${p.errors.join(', ')}">❌ ${p.errors[0]}</span>`;
        }

        tbody.innerHTML += `
            <tr style="background: ${rowBg}; border-bottom: ${rowBorder || '1px solid rgba(255,255,255,0.03)'}">
                <td style="text-align: center; color: #64748b; font-size: 12px; font-weight: 600; padding: 10px;">${p.excelRow}</td>
                <td style="padding: 10px;"><span style="color: #6366f1; font-weight: 600;">${p.sku || '-'}</span></td>
                <td style="max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 10px;" title="${p.nombre}">${p.nombre || '-'}</td>
                <td style="padding: 10px;">${p.unidad || '-'}</td>
                <td style="color: #10b981; font-weight: 600; padding: 10px;">$${p.precioVenta.toFixed(2)}</td>
                <td style="color: #3b82f6; font-weight: 600; padding: 10px;">${p.precioMayoreo !== null ? '$' + p.precioMayoreo.toFixed(2) : '-'}</td>
                <td style="color: #8b5cf6; font-weight: 600; padding: 10px;">${p.precioDistribuidor !== null ? '$' + p.precioDistribuidor.toFixed(2) : '-'}</td>
                <td style="color: #f59e0b; font-weight: 600; padding: 10px;">${p.costo !== null ? '$' + p.costo.toFixed(2) : '-'}</td>
                <td style="max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 10px;" title="${p.proveedorNombre}">${p.proveedorNombre || '-'}</td>
                <td style="font-size: 11px; padding: 10px;">${p.grupoNombre || '-'}/${p.familiaNombre || '-'}</td>
                <td style="padding: 10px;">${statusBadge}</td>
            </tr>
        `;
    });
}

function downloadTemplateExcel() {
    // Definir las columnas de la plantilla
    const data = [
        [
            "SKU (Obligatorio)", 
            "Código de Barras", 
            "Nombre (Obligatorio)", 
            "Unidad (Obligatorio)", 
            "Precio Tienda", 
            "Precio Mayoreo", 
            "Precio Distribuidor", 
            "Costo (Recomendado)", 
            "Proveedor (Recomendado)", 
            "Grupo (Opcional)", 
            "Familia (Opcional)", 
            "Descripción (Opcional)", 
            "Presentaciones (Opcional)"
        ],
        [
            "CC360-MULT-P1L", 
            "7501234567890", 
            "Desinfectante Multiusos Pino 1L", 
            "Litro", 
            "", // Se calculará automáticamente a 18.50 desde el costo de 9.25
            "", // Se calculará automáticamente a 13.88 desde el costo de 9.25
            "", // Se calculará automáticamente a 12.03 desde el costo de 9.25
            9.25, 
            bulkSuppliers[0]?.nombre || "Proveedor General", 
            bulkGroups[0]?.nombre || "Químicos", 
            bulkFamilies.find(f => f.idGrupo === bulkGroups[0]?.id)?.nombre || "Desinfectantes", 
            "Desinfectante concentrado biodegradable aroma a pino", 
            "Caja con 12 botellas de 1L"
        ],
        [
            "CC360-AQUA-5L", 
            "", 
            "Agua Desmineralizada Porrón 5L", 
            "Porrón", 
            45.00, // Forzado manual
            30.00, // Forzado manual
            26.00, // Forzado manual
            15.00, 
            bulkSuppliers[0]?.nombre || "Proveedor General", 
            bulkGroups[0]?.nombre || "Químicos", 
            bulkFamilies.find(f => f.idGrupo === bulkGroups[0]?.id)?.nombre || "Aguas", 
            "Agua ultrapura desmineralizada", 
            "Porrón individual de 5L"
        ]
    ];

    // Crear libro de trabajo
    const ws = XLSX.utils.aoa_to_sheet(data);

    // Ajustar anchos de columnas
    const wscols = [
        {wch: 18}, // SKU
        {wch: 18}, // Codigo de barras
        {wch: 32}, // Nombre
        {wch: 18}, // Unidad
        {wch: 26}, // Precio Tienda
        {wch: 26}, // Precio Mayoreo
        {wch: 28}, // Precio Distribuidor
        {wch: 16}, // Costo
        {wch: 22}, // Proveedor
        {wch: 18}, // Grupo
        {wch: 18}, // Familia
        {wch: 38}, // Descripcion
        {wch: 28}  // Presentaciones
    ];
    ws['!cols'] = wscols;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Productos");

    // Escribir archivo
    XLSX.writeFile(wb, "Plantilla_Carga_Masiva_Productos.xlsx");
}

async function submitBulkImport() {
    const validProducts = bulkParsedProducts.filter(p => p.isValid);
    if (validProducts.length === 0) {
        alert('No hay productos válidos para importar.');
        return;
    }

    const estrategia = document.getElementById('bulkEstrategia').value;
    const btnConfirm = document.getElementById('btnConfirmBulk');
    const originalText = btnConfirm.innerHTML;

    btnConfirm.disabled = true;
    btnConfirm.innerHTML = `⏳ Importando ${validProducts.length} productos...`;
    btnConfirm.style.opacity = '0.7';

    try {
        const response = await fetch(`/api/productos/bulk?estrategiaDuplicados=${estrategia}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(validProducts)
        });

        if (!response.ok) {
            const err = await response.text();
            alert('Error al realizar la importación: ' + err);
            return;
        }

        const res = await response.json();
        
        // Mensaje de éxito detallado
        alert(`¡Importación completada con éxito!
-----------------------------------
Total Procesados: ${res.totalProcesados}
Nuevos Creados: ${res.insertados}
Existentes Actualizados: ${res.actualizados}
Omitidos por SKU duplicado: ${res.omitidos}`);

        closeBulkModal();
        loadProducts(); // Recargar la tabla principal
    } catch (err) {
        console.error(err);
        alert('Error de conexión al enviar la carga masiva.');
    } finally {
        btnConfirm.disabled = false;
        btnConfirm.innerHTML = originalText;
        btnConfirm.style.opacity = '1';
    }
}

loadGroups();
loadUnits();
loadProducts();
