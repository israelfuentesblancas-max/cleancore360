const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('familias');

async function loadGroups() {
    const res = await fetch('/api/catalogos/grupos', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const grupos = await res.json();
    const select = document.getElementById('idGrupo');
    select.innerHTML = '<option value="">Seleccione Grupo...</option>';
    grupos.forEach(g => {
        select.innerHTML += `<option value="${g.id}">${g.nombre}</option>`;
    });
}

async function loadFamilies() {
    try {
        const res = await fetch('/api/catalogos/familias/0', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const familias = await res.json();
        const body = document.getElementById('familiasBody');
        body.innerHTML = '';

        familias.forEach(f => {
            body.innerHTML += `
                <tr>
                    <td>${f.id}</td>
                    <td><span style="color: var(--primary); font-weight: 600">${f.grupo}</span></td>
                    <td><b>${f.nombre}</b></td>
                    <td><span class="status-pill status-aceptada">Activo</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="action-btn edit" onclick="editFamily(${f.id}, ${f.idGrupo}, '${f.nombre}')" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button class="action-btn delete" onclick="deleteFamily(${f.id})" title="Eliminar">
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
    document.getElementById('familiaForm').reset();
    document.getElementById('familiaId').value = '';
    document.getElementById('modalTitle').innerText = 'Nueva Familia';
    document.getElementById('familiaModal').style.display = 'flex';
}

function editFamily(id, idGrupo, nombre) {
    document.getElementById('familiaId').value = id;
    document.getElementById('idGrupo').value = idGrupo;
    document.getElementById('nombreFamilia').value = nombre;
    document.getElementById('modalTitle').innerText = 'Editar Familia';
    document.getElementById('familiaModal').style.display = 'flex';
}

async function deleteFamily(id) {
    if (!confirm('¿Seguro que desea eliminar esta familia?')) return;
    const res = await fetch(`/api/catalogos/familias/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) loadFamilies();
    else alert('No se pudo eliminar la familia');
}

function closeModal() { document.getElementById('familiaModal').style.display = 'none'; }

document.getElementById('familiaForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('familiaId').value;
    const idGrupo = parseInt(document.getElementById('idGrupo').value);
    const nombre = document.getElementById('nombreFamilia').value;
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/api/catalogos/familias/${id}` : '/api/catalogos/familias';

    await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: id ? parseInt(id) : 0, idGrupo, nombre })
    });
    
    closeModal();
    loadFamilies();
});

loadGroups();
loadFamilies();
