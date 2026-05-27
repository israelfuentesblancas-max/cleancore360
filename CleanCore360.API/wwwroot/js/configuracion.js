const token = localStorage.getItem('cc360_token');
if (!token) window.location.href = '/';

renderSidebar('configuracion');

let rawConfigs = [];

async function loadConfigurations() {
    try {
        const response = await fetch('/api/configuraciones', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            console.error('Error al cargar las configuraciones');
            return;
        }

        rawConfigs = await response.json();
        
        const mTienda = rawConfigs.find(c => c.clave === 'MargenTienda');
        const mMayoreo = rawConfigs.find(c => c.clave === 'MargenMayoreo');
        const mDistribuidor = rawConfigs.find(c => c.clave === 'MargenDistribuidor');

        if (mTienda) document.getElementById('margenTienda').value = parseFloat(mTienda.valor);
        if (mMayoreo) document.getElementById('margenMayoreo').value = parseFloat(mMayoreo.valor);
        if (mDistribuidor) document.getElementById('margenDistribuidor').value = parseFloat(mDistribuidor.valor);
    } catch (e) {
        console.error(e);
    }
}

document.getElementById('configForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const vTienda = document.getElementById('margenTienda').value;
    const vMayoreo = document.getElementById('margenMayoreo').value;
    const vDistribuidor = document.getElementById('margenDistribuidor').value;

    const data = [
        { clave: 'MargenTienda', valor: vTienda },
        { clave: 'MargenMayoreo', valor: vMayoreo },
        { clave: 'MargenDistribuidor', valor: vDistribuidor }
    ];

    try {
        const response = await fetch('/api/configuraciones', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showSuccessIndicator();
        } else {
            alert('Error al guardar las configuraciones.');
        }
    } catch (err) {
        console.error(err);
        alert('Error de conexión.');
    }
});

function showSuccessIndicator() {
    const indicator = document.getElementById('saveIndicator');
    indicator.classList.add('show');
    setTimeout(() => {
        indicator.classList.remove('show');
    }, 3000);
}

loadConfigurations();
