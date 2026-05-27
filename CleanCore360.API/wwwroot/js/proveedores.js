const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('proveedores');

async function loadCondiciones() {
    const res = await fetch('/api/catalogos/condiciones', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    const select = document.getElementById('idCondicionPago');
    select.innerHTML = '<option value="">-- Seleccionar Condición --</option>';
    data.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });
}

async function loadProveedores() {
    const res = await fetch('/api/proveedores', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    const body = document.getElementById('proveedoresBody');
    body.innerHTML = '';
    data.forEach(p => {
        body.innerHTML += `
            <tr>
                <td><b style="color: #10b981">${p.nombre}</b></td>
                <td><span style="font-family: monospace">${p.rfc || '-'}</span></td>
                <td>
                    <div style="font-size: 13px"><strong>${p.condicionPagoNombre || 'Sin asignar'}</strong></div>
                    <div style="font-size: 11px; color: #94a3b8">${p.ciudad || ''}, ${p.estadoProv || ''}</div>
                </td>
                <td>${p.contacto || '-'}</td>
                <td>
                    <div style="font-size: 12px">
                        <div>📞 ${p.telefono || p.celular || '-'}</div>
                        <div style="color: #94a3b8">✉️ ${p.email || '-'}</div>
                    </div>
                </td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="action-btn edit" onclick="editProveedor(${p.id})" title="Editar">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="action-btn delete" onclick="deleteProveedor(${p.id})" title="Eliminar">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

async function editProveedor(id) {
    const res = await fetch(`/api/proveedores/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const p = await res.json();
    
    document.getElementById('proveedorId').value = p.id;
    document.getElementById('nombreProv').value = p.nombre;
    document.getElementById('rfcProv').value = p.rfc || '';
    document.getElementById('paisProv').value = p.pais || 'MÉXICO';
    document.getElementById('dirProv').value = p.direccion || '';
    document.getElementById('colProv').value = p.colonia || '';
    document.getElementById('cpProv').value = p.cp || '';
    document.getElementById('ciuProv').value = p.ciudad || '';
    document.getElementById('estProv').value = p.estadoProv || '';
    document.getElementById('contactoProv').value = p.contacto || '';
    document.getElementById('telProv').value = p.telefono || '';
    document.getElementById('celProv').value = p.celular || '';
    document.getElementById('emailProv').value = p.email || '';
    document.getElementById('activoProv').value = p.activo.toString();
    document.getElementById('idCondicionPago').value = p.idCondicionPago || '';

    document.getElementById('modalTitle').innerText = 'Editar Proveedor';
    openModal();
}

async function deleteProveedor(id) {
    if (!confirm('¿Está seguro de eliminar este proveedor?')) return;
    const res = await fetch(`/api/proveedores/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
        loadProveedores();
    } else {
        const err = await res.text();
        alert(err || 'No se pudo eliminar el proveedor.');
    }
}

function openModal() { document.getElementById('proveedorModal').style.display = 'flex'; }
function closeModal() { 
    document.getElementById('proveedorModal').style.display = 'none';
    document.getElementById('proveedorForm').reset();
    document.getElementById('proveedorId').value = '';
    document.getElementById('modalTitle').innerText = 'Ficha de Proveedor';
}

document.getElementById('proveedorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('proveedorId').value;
    const condId = document.getElementById('idCondicionPago').value;
    
    const data = {
        id: id ? parseInt(id) : 0,
        nombre: document.getElementById('nombreProv').value,
        rfc: document.getElementById('rfcProv').value,
        contacto: document.getElementById('contactoProv').value,
        telefono: document.getElementById('telProv').value,
        celular: document.getElementById('celProv').value,
        email: document.getElementById('emailProv').value,
        direccion: document.getElementById('dirProv').value,
        colonia: document.getElementById('colProv').value,
        cp: document.getElementById('cpProv').value,
        ciudad: document.getElementById('ciuProv').value,
        estadoProv: document.getElementById('estProv').value,
        pais: document.getElementById('paisProv').value,
        activo: document.getElementById('activoProv').value === 'true',
        idCondicionPago: condId ? parseInt(condId) : null
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/proveedores/${id}` : '/api/proveedores';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (res.ok) {
        closeModal();
        loadProveedores();
    } else {
        alert('Error al guardar el proveedor');
    }
});

loadCondiciones();
loadProveedores();
