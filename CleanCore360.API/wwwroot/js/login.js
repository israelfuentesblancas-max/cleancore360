// Aplicar tema guardado
const savedTheme = localStorage.getItem('cc360_theme') || 'default';
document.body.setAttribute('data-theme', savedTheme);

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('loginBtn');
    const errorMsg = document.getElementById('errorMessage');
    
    // Reset state
    errorMsg.innerText = '';
    btn.classList.add('loading');
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar token y datos del usuario
            localStorage.setItem('cc360_token', data.token);
            localStorage.setItem('cc360_user', JSON.stringify({
                nombre: data.nombre,
                email: data.email
            }));
            
            // Redirigir al inicio (bienvenida)
            window.location.href = '/dashboard.html';
        } else {
            errorMsg.innerText = data || 'Error al iniciar sesión';
        }
    } catch (error) {
        console.error('Login error:', error);
        errorMsg.innerText = 'Error de conexión con el servidor';
    } finally {
        btn.classList.remove('loading');
    }
});
