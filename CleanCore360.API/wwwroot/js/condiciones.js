const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('condiciones');

async function loadCondiciones() {
    try {
        const res = await fetch('/api/catalogos/condiciones', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        const body = document.getElementById('condicionesBody');
        body.innerHTML = '';

        data.forEach(c => {
            body.innerHTML += `
                <tr>
                    <td>${c.id}</td>
                    <td><strong>${c.nombre}</strong></td>
                    <td>${c.diasCredito} días</td>
                    <td><span class="status-pill ${c.activo ? 'status-aceptada' : 'status-rechazada'}">${c.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn edit" onclick="editCondicion(${c.id})" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteCondicion(${c.id})" title="Eliminar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

async function editCondicion(id) {
    const res = await fetch(`/api/catalogos/condiciones/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const c = await res.json();
    
    document.getElementById('condicionId').value = c.id;
    document.getElementById('nombreCondicion').value = c.nombre;
    document.getElementById('diasCredito').value = c.diasCredito;
    document.getElementById('activoCond').value = c.activo.toString();
    
    document.getElementById('modalTitle').innerText = 'Editar Condición';
    openModal();
}

async function deleteCondicion(id) {
    if (!confirm('¿Está seguro de eliminar esta condición?')) return;
    const res = await fetch(`/api/catalogos/condiciones/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
        if (res.status === 200) {
            const result = await res.json();
            alert(result.message);
        }
        loadCondiciones();
    }
}

function openModal() { document.getElementById('condicionModal').style.display = 'flex'; }
function closeModal() { 
    document.getElementById('condicionModal').style.display = 'none';
    document.getElementById('condicionForm').reset();
    document.getElementById('condicionId').value = '';
    document.getElementById('modalTitle').innerText = 'Nueva Condición de Pago';
}

document.getElementById('condicionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('condicionId').value;
    const data = {
        id: id ? parseInt(id) : 0,
        nombre: document.getElementById('nombreCondicion').value,
        diasCredito: parseInt(document.getElementById('diasCredito').value),
        activo: document.getElementById('activoCond').value === 'true'
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/catalogos/condiciones/${id}` : '/api/catalogos/condiciones';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        closeModal();
        loadCondiciones();
    }
});

loadCondiciones();
