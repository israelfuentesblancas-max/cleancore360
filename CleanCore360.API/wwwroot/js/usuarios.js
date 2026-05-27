const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('usuarios');

// ─── Cargar lista de usuarios ────────────────────────────────────────────────
async function loadUsers() {
    try {
        const res = await fetch('/api/usuarios', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const users = await res.json();
        const body = document.getElementById('usuariosBody');
        body.innerHTML = '';
        users.forEach(u => {
            const rowOpacity = u.activo ? '1' : '0.5';
            body.innerHTML += `
                <tr style="opacity: ${rowOpacity}">
                    <td style="color:#64748b; font-size:12px">#${u.id}</td>
                    <td style="font-weight:600">${u.nombre}</td>
                    <td style="color:#94a3b8">${u.email}</td>
                    <td><span style="color:#10b981; font-weight:600">${u.perfil || 'Sin Perfil'}</span></td>
                    <td>
                        <span class="status-badge" style="
                            background: ${u.activo ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'};
                            color: ${u.activo ? '#10b981' : '#ef4444'};
                            border: 1px solid ${u.activo ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}">
                            ${u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                    </td>
                    <td>
                        <div style="display:flex; gap:8px;">
                            <button class="action-btn" style="color:#f59e0b; border-color:rgba(245,158,11,0.2);" onclick="openResetModal(${u.id}, '${u.nombre}')" title="Cambiar Contraseña">
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                                </svg>
                            </button>
                            <button class="action-btn edit" onclick="editUser(${u.id})" title="Editar">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                            </button>
                            <button class="action-btn delete" onclick="deactivateUser(${u.id}, '${u.nombre}', ${u.activo})" title="${u.activo ? 'Desactivar' : 'Ya inactivo'}">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${u.activo ? '#ef4444' : '#64748b'}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="12" cy="12" r="10"/>
                                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                                </svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (err) { console.error('Error cargando usuarios:', err); }
}

// ─── Cargar perfiles en el select ────────────────────────────────────────────
async function loadPerfiles() {
    const res = await fetch('/api/usuarios/perfiles', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const perfiles = await res.json();
    const select = document.getElementById('idPerfil');
    // Limpiar y mantener el placeholder
    select.innerHTML = '<option value="">Seleccione Perfil...</option>';
    perfiles.forEach(p => {
        select.innerHTML += `<option value="${p.id}">${p.nombre}</option>`;
    });
}

// ─── Abrir modal nuevo usuario ───────────────────────────────────────────────
function openModal() {
    document.getElementById('usuarioForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('modalTitle').innerText = 'Nuevo Usuario';
    document.getElementById('passwordNote').style.display = 'none';
    document.getElementById('password').required = true;
    document.getElementById('passwordConfirm').required = true;
    document.getElementById('usuarioModal').style.display = 'flex';
    loadPerfiles();
}

// ─── Abrir modal editar usuario ──────────────────────────────────────────────
async function editUser(id) {
    const res = await fetch(`/api/usuarios/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const u = await res.json();

    await loadPerfiles();

    document.getElementById('userId').value = u.id;
    document.getElementById('nombre').value = u.nombre;
    document.getElementById('email').value = u.email;
    document.getElementById('idPerfil').value = u.idPerfil || '';
    document.getElementById('activo').value = u.activo.toString();
    document.getElementById('password').value = '';
    document.getElementById('passwordConfirm').value = '';
    document.getElementById('password').required = false;
    document.getElementById('passwordConfirm').required = false;
    document.getElementById('passwordNote').style.display = 'block';
    document.getElementById('modalTitle').innerText = 'Editar Usuario';
    document.getElementById('usuarioModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('usuarioModal').style.display = 'none';
}

// ─── Desactivar usuario (soft delete) ───────────────────────────────────────
async function deactivateUser(id, nombre, activo) {
    if (!activo) { alert(`El usuario "${nombre}" ya está inactivo.`); return; }
    if (!confirm(`¿Desactivar al usuario "${nombre}"?\nPodrá reactivarlo editando su estado.`)) return;

    const res = await fetch(`/api/usuarios/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) { loadUsers(); }
    else { alert('No se pudo desactivar el usuario.'); }
}

// ─── Submit formulario (crear o editar) ─────────────────────────────────────
document.getElementById('usuarioForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('userId').value;
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const idPerfil = document.getElementById('idPerfil').value;
    const activo = document.getElementById('activo').value === 'true';
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;

    // Validar contraseña solo si se proporcionó
    if (password || !id) {
        if (password.length < 6) {
            alert('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (password !== passwordConfirm) {
            alert('Las contraseñas no coinciden.');
            return;
        }
    }

    if (!idPerfil) { alert('Seleccione un perfil para el usuario.'); return; }

    let res;

    if (!id) {
        // ── CREAR NUEVO USUARIO ──
        res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ nombre, email, password, idPerfil: parseInt(idPerfil) })
        });
    } else {
        // ── EDITAR USUARIO EXISTENTE ──
        const body = { id: parseInt(id), nombre, email, idPerfil: parseInt(idPerfil), activo };

        // Solo actualizar contraseña si se proporcionó una nueva
        if (password) {
            body.password = password;
        }

        res = await fetch(`/api/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });
    }

    if (res.ok) {
        closeModal();
        loadUsers();
    } else {
        const error = await res.text();
        alert(error || 'Error al guardar el usuario.');
    }
});

// ─── Reset Contraseña ───────────────────────────────────────────────────
function openResetModal(id, nombre) {
    document.getElementById('resetUserId').value = id;
    document.getElementById('resetUserName').innerText = `Usuario: ${nombre}`;
    document.getElementById('resetForm').reset();
    document.getElementById('resetModal').style.display = 'flex';
}

function closeResetModal() {
    document.getElementById('resetModal').style.display = 'none';
}

document.getElementById('resetForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('resetUserId').value;
    const nueva = document.getElementById('nuevaPassword').value;
    const confirmar = document.getElementById('nuevaPasswordConfirm').value;

    if (nueva.length < 6) { alert('La contraseña debe tener al menos 6 caracteres.'); return; }
    if (nueva !== confirmar) { alert('Las contraseñas no coinciden.'); return; }

    const res = await fetch(`/api/usuarios/${id}/reset-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nuevaPassword: nueva })
    });

    if (res.ok) {
        closeResetModal();
        alert('✅ Contraseña actualizada correctamente.');
    } else {
        const err = await res.text();
        alert('Error: ' + err);
    }
});

// ─── Inicio ───────────────────────────────────────────────────────────────────
function logout() {
    localStorage.removeItem('cc360_token');
    localStorage.removeItem('cc360_user');
    window.location.href = '/';
}

document.getElementById('userBottom').addEventListener('click', logout);

loadUsers();
loadPerfiles();
