const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('clientes');

async function loadClientes() {
    try {
        const res = await fetch('/api/clientes', { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();
        const body = document.getElementById('clientesBody');
        body.innerHTML = '';
        data.forEach(c => {
            const statusClass = c.activo ? 'status-badge' : 'status-badge-inactive';
            const statusText = c.activo ? 'Activo' : 'Inactivo';
            
            body.innerHTML += `
                <tr>
                    <td><b style="color: #10b981">${c.nombre}</b></td>
                    <td>${c.rfc || '-'}</td>
                    <td>${c.contacto || '-'}</td>
                    <td>
                        <div style="font-size: 12px">
                            <div>📞 ${c.telefono || '-'}</div>
                            <div style="color: #94a3b8">✉️ ${c.email || '-'}</div>
                        </div>
                    </td>
                    <td><span class="status-pill ${c.activo ? 'status-aceptada' : 'status-rechazada'}">${statusText}</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn edit" onclick="editCliente(${c.id})" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteCliente(${c.id})" title="Eliminar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

async function editCliente(id) {
    const res = await fetch(`/api/clientes/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const c = await res.json();
    
    document.getElementById('clienteId').value = c.id;
    document.getElementById('nombreCli').value = c.nombre;
    document.getElementById('rfcCli').value = c.rfc || '';
    document.getElementById('contactoCli').value = c.contacto || '';
    document.getElementById('telCli').value = c.telefono || '';
    document.getElementById('emailCli').value = c.email || '';
    document.getElementById('dirCli').value = c.direccion || '';
    document.getElementById('activoCli').value = c.activo.toString();
    
    document.getElementById('modalTitle').innerText = 'Editar Cliente';
    openModal();
}

async function deleteCliente(id) {
    if (!confirm('¿Está seguro de eliminar este cliente?')) return;
    const res = await fetch(`/api/clientes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
        if (res.status === 200) {
            const result = await res.json();
            alert(result.message);
        }
        loadClientes();
    }
}

function openModal() { document.getElementById('clienteModal').style.display = 'flex'; }
function closeModal() { 
    document.getElementById('clienteModal').style.display = 'none';
    document.getElementById('clienteForm').reset();
    document.getElementById('clienteId').value = '';
    document.getElementById('modalTitle').innerText = 'Ficha de Cliente';
}

document.getElementById('clienteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('clienteId').value;
    const data = {
        id: id ? parseInt(id) : 0,
        nombre: document.getElementById('nombreCli').value,
        rfc: document.getElementById('rfcCli').value,
        contacto: document.getElementById('contactoCli').value,
        telefono: document.getElementById('telCli').value,
        email: document.getElementById('emailCli').value,
        direccion: document.getElementById('dirCli').value,
        activo: document.getElementById('activoCli').value === 'true'
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/clientes/${id}` : '/api/clientes';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        closeModal();
        loadClientes();
    }
});

loadClientes();
