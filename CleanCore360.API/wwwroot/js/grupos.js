const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('grupos');

async function loadGroups() {
    try {
        const response = await fetch('/api/catalogos/grupos', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const grupos = await response.json();
        const body = document.getElementById('gruposBody');
        body.innerHTML = '';

        grupos.forEach(g => {
            body.innerHTML += `
                <tr>
                    <td>${g.id}</td>
                    <td><b>${g.nombre}</b></td>
                    <td><span class="status-pill status-aceptada">Activo</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn edit" onclick="editGroup(${g.id}, '${g.nombre}')" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteGroup(${g.id})" title="Eliminar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

function openModal() {
    document.getElementById('grupoForm').reset();
    document.getElementById('grupoId').value = '';
    document.getElementById('modalTitle').innerText = 'Nuevo Grupo';
    document.getElementById('grupoModal').style.display = 'flex';
}

function editGroup(id, nombre) {
    document.getElementById('grupoId').value = id;
    document.getElementById('nombreGrupo').value = nombre;
    document.getElementById('modalTitle').innerText = 'Editar Grupo';
    document.getElementById('grupoModal').style.display = 'flex';
}

async function deleteGroup(id) {
    if (!confirm('¿Seguro que desea eliminar este grupo?')) return;
    const res = await fetch(`/api/catalogos/grupos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) loadGroups();
    else alert('No se pudo eliminar el grupo');
}

function closeModal() { document.getElementById('grupoModal').style.display = 'none'; }

document.getElementById('grupoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('grupoId').value;
    const nombre = document.getElementById('nombreGrupo').value;
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/catalogos/grupos/${id}` : '/api/catalogos/grupos';

    await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: id ? parseInt(id) : 0, nombre })
    });
    
    closeModal();
    loadGroups();
});

loadGroups();
