const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('unidades');

async function loadUnits() {
    try {
        const response = await fetch('/api/catalogos/unidades', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const unidades = await response.json();
        const body = document.getElementById('unidadesBody');
        body.innerHTML = '';

        unidades.forEach(u => {
            body.innerHTML += `
                <tr>
                    <td>${u.id}</td>
                    <td><b>${u.nombre}</b></td>
                    <td><span class="status-pill status-aceptada">Activo</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn edit" onclick="editUnit(${u.id}, '${u.nombre}')" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteUnit(${u.id})" title="Eliminar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) {
        console.error('Error al cargar unidades:', e);
    }
}

function openModal() {
    document.getElementById('unidadForm').reset();
    document.getElementById('unidadId').value = '';
    document.getElementById('modalTitle').innerText = 'Nueva Unidad';
    document.getElementById('unidadModal').style.display = 'flex';
}

function editUnit(id, nombre) {
    document.getElementById('unidadId').value = id;
    document.getElementById('nombreUnidad').value = nombre;
    document.getElementById('modalTitle').innerText = 'Editar Unidad';
    document.getElementById('unidadModal').style.display = 'flex';
}

async function deleteUnit(id) {
    if (!confirm('¿Seguro que desea eliminar esta unidad de medida?')) return;
    try {
        const res = await fetch(`/api/catalogos/unidades/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            loadUnits();
        } else {
            const errMsg = await res.text();
            alert(errMsg || 'No se pudo eliminar la unidad. Puede estar en uso.');
        }
    } catch (err) {
        console.error(err);
        alert('Error de conexión al eliminar la unidad.');
    }
}

function closeModal() {
    document.getElementById('unidadModal').style.display = 'none';
}

document.getElementById('unidadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('unidadId').value;
    const nombre = document.getElementById('nombreUnidad').value;
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/catalogos/unidades/${id}` : '/api/catalogos/unidades';

    try {
        const res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ id: id ? parseInt(id) : 0, nombre })
        });
        
        if (res.ok) {
            closeModal();
            loadUnits();
        } else {
            const err = await res.text();
            alert('Error al guardar la unidad: ' + err);
        }
    } catch (err) {
        console.error(err);
        alert('Error de conexión.');
    }
});

loadUnits();
