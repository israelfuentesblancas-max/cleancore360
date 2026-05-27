function renderSidebar(activePage) {
    const nav = document.getElementById('sidebarNav');
    if (!nav) return;

    // Actualizar nombre en logo
    const logoTitle = document.querySelector('.logo h2');
    if (logoTitle) {
        logoTitle.innerHTML = `CleanCore<span>360</span>`;
    }

    // Insertar Selector de Temas antes del Nav
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !document.querySelector('.theme-selector')) {
        const themeDiv = document.createElement('div');
        themeDiv.className = 'theme-selector';
        themeDiv.innerHTML = `
            <div class="theme-btn default" onclick="setTheme('default')" title="Azul Profundo"></div>
            <div class="theme-btn dark" onclick="setTheme('dark')" title="Negro Obsidian"></div>
            <div class="theme-btn emerald" onclick="setTheme('emerald')" title="Esmeralda"></div>
            <div class="theme-btn ruby" onclick="setTheme('ruby')" title="Rubí"></div>
        `;
        sidebar.insertBefore(themeDiv, nav);
    }

    nav.innerHTML = `
        <a href="dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Inicio
        </a>
        
        <div class="nav-group" id="groupVentas">
            <div class="nav-header" onclick="toggleGroup('groupVentas')">
                <div style="display:flex; align-items:center; gap:12px;">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/></svg>
                    Ventas
                </div>
                <svg viewBox="0 0 24 24" class="arrow" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 9l-7 7-7-7"/></svg>
            </div>
            <div class="nav-sub">
                <a href="ventas.html" class="${activePage === 'ventas' ? 'active' : ''}">Ventas</a>
                <a href="cotizaciones.html" class="${activePage === 'cotizaciones' ? 'active' : ''}">Cotizaciones</a>
            </div>
        </div>

        <div class="nav-group" id="groupOperacion">
            <div class="nav-header" onclick="toggleGroup('groupOperacion')">
                <div style="display:flex; align-items:center; gap:12px;">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-2-1-2 1v10l2 1 2-1V8z"/><path d="M7 8l-2-1-2 1v10l2 1 2-1V8z"/><path d="M14 8l-2-1-2 1v10l2 1 2-1V8z"/><path d="M3 7l9-4 9 4"/><path d="M3 17l9 4 9-4"/></svg>
                    Operación
                </div>
                <svg viewBox="0 0 24 24" class="arrow" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 9l-7 7-7-7"/></svg>
            </div>
            <div class="nav-sub">
                <a href="productos.html" class="${activePage === 'productos' ? 'active' : ''}">Productos</a>
                <a href="inventarios.html" class="${activePage === 'inventarios' ? 'active' : ''}">Inventarios</a>
            </div>
        </div>

        <div class="nav-group" id="groupSocios">
            <div class="nav-header" onclick="toggleGroup('groupSocios')">
                <div style="display:flex; align-items:center; gap:12px;">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                    Socios de Negocio
                </div>
                <svg viewBox="0 0 24 24" class="arrow" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 9l-7 7-7-7"/></svg>
            </div>
            <div class="nav-sub">
                <a href="clientes.html" class="${activePage === 'clientes' ? 'active' : ''}">Clientes</a>
                <a href="proveedores.html" class="${activePage === 'proveedores' ? 'active' : ''}">Proveedores</a>
                <a href="condiciones.html" class="${activePage === 'condiciones' ? 'active' : ''}">Condiciones de Pago</a>
            </div>
        </div>

        <div class="nav-group" id="groupConfig">
            <div class="nav-header" onclick="toggleGroup('groupConfig')">
                <div style="display:flex; align-items:center; gap:12px;">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
                    Configuración
                </div>
                <svg viewBox="0 0 24 24" class="arrow" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 9l-7 7-7-7"/></svg>
            </div>
            <div class="nav-sub">
                <a href="grupos.html" class="${activePage === 'grupos' ? 'active' : ''}">Grupos de Artículos</a>
                <a href="familias.html" class="${activePage === 'familias' ? 'active' : ''}">Familias de Artículos</a>
                <a href="unidades.html" class="${activePage === 'unidades' ? 'active' : ''}">Unidades de Medida</a>
                <a href="configuracion.html" class="${activePage === 'configuracion' ? 'active' : ''}">Márgenes de Utilidad</a>
                <a href="usuarios.html" class="${activePage === 'usuarios' ? 'active' : ''}">Usuarios</a>
                <a href="perfiles.html" class="${activePage === 'perfiles' ? 'active' : ''}">Perfiles</a>
                <a href="permisos.html" class="${activePage === 'permisos' ? 'active' : ''}">Permisos</a>
            </div>
        </div>
    `;

    if (['ventas', 'cotizaciones'].includes(activePage)) expandGroup('groupVentas');
    if (['productos', 'inventarios'].includes(activePage)) expandGroup('groupOperacion');
    if (['clientes', 'proveedores', 'condiciones'].includes(activePage)) expandGroup('groupSocios');
    if (['grupos', 'familias', 'unidades', 'configuracion', 'usuarios', 'perfiles', 'permisos'].includes(activePage)) expandGroup('groupConfig');

    applyTheme();

    // Inyectar Backdrop si no existe (Móvil / Tabletas)
    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        backdrop.onclick = () => {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) sidebar.classList.remove('active');
            backdrop.classList.remove('active');
        };
        document.body.appendChild(backdrop);
    }

    // Inyectar Botón Toggle Hamburguesa en el Header de la página
    setTimeout(() => {
        const header = document.querySelector('header');
        if (header && !document.querySelector('.sidebar-toggle')) {
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'sidebar-toggle';
            toggleBtn.setAttribute('type', 'button');
            toggleBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
            `;
            toggleBtn.onclick = () => {
                const sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    const isActive = sidebar.classList.toggle('active');
                    if (isActive) backdrop.classList.add('active');
                    else backdrop.classList.remove('active');
                }
            };
            header.insertBefore(toggleBtn, header.firstChild);
        }
    }, 100);
}

function expandGroup(id) {
    const group = document.getElementById(id);
    if (group) {
        group.classList.add('open');
        group.querySelector('.nav-header').classList.add('open');
    }
}

function toggleGroup(id) {
    const group = document.getElementById(id);
    const header = group.querySelector('.nav-header');
    group.classList.toggle('open');
    header.classList.toggle('open');
}

// Lógica de Temas
function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('cc360_theme', theme);
}

function applyTheme() {
    const savedTheme = localStorage.getItem('cc360_theme') || 'default';
    document.body.setAttribute('data-theme', savedTheme);
}

// Auto-aplicar tema al cargar el script por primera vez
applyTheme();

const currentUser = JSON.parse(localStorage.getItem('cc360_user'));
if (currentUser && document.getElementById('userName')) {
    document.getElementById('userName').innerText = currentUser.nombre;
}

function logout() {
    localStorage.removeItem('cc360_token');
    localStorage.removeItem('cc360_user');
    window.location.href = '/';
}

if (document.getElementById('userBottom')) {
    document.getElementById('userBottom').addEventListener('click', logout);
}
