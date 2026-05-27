const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('perfiles');

async function loadPerfiles() {
    const res = await fetch('/api/usuarios/perfiles', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const perfiles = await res.json();
    const body = document.getElementById('perfilesBody');
    body.innerHTML = '';
    perfiles.forEach(p => {
        body.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td><b>${p.nombre}</b></td>
                <td>${p.descripcion || '-'}</td>
                <td><span class="status-pill status-aceptada">Activo</span></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="action-btn edit" onclick="editPerfil(${p.id}, '${p.nombre}', '${p.descripcion || ''}')" title="Editar">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="action-btn delete" onclick="deletePerfil(${p.id})" title="Eliminar">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

function openModal() {
    document.getElementById('perfilForm').reset();
    document.getElementById('perfilId').value = '';
    document.getElementById('modalTitle').innerText = 'Nuevo Perfil';
    document.getElementById('perfilModal').style.display = 'flex';
}

function editPerfil(id, nombre, descripcion) {
    document.getElementById('perfilId').value = id;
    document.getElementById('nombrePerfil').value = nombre;
    document.getElementById('descPerfil').value = descripcion;
    document.getElementById('modalTitle').innerText = 'Editar Perfil';
    document.getElementById('perfilModal').style.display = 'flex';
}

async function deletePerfil(id) {
    if (!confirm('¿Seguro que desea eliminar este perfil?')) return;
    const res = await fetch(`/api/usuarios/perfiles/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) loadPerfiles();
    else alert('No se pudo eliminar el perfil');
}

function closeModal() { document.getElementById('perfilModal').style.display = 'none'; }

document.getElementById('perfilForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('perfilId').value;
    const data = {
        id: id ? parseInt(id) : 0,
        nombre: document.getElementById('nombrePerfil').value,
        descripcion: document.getElementById('descPerfil').value
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/usuarios/perfiles/${id}` : '/api/usuarios/perfiles';

    await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    
    closeModal();
    loadPerfiles();
});

loadPerfiles();
