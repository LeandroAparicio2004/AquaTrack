// Funciones comunes de las páginas "Botón de arrepentimiento" y "Botón de baja".
function escaparHtml(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function formatearFechaCorta(fecha) {
    return new Date(fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatearPesos(valor) {
    return Number(valor || 0).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
}

async function obtenerUsuarioActual() {
    const { data: { session } } = await supabaseCliente.auth.getSession();
    return session ? session.user : null;
}

function mostrarSinSesion(contenedor) {
    contenedor.innerHTML = `
        <div class="accion-vacio">
            <p>Para usar este botón tenés que iniciar sesión.</p>
            <a class="btn btn-principal" href="login.html">Iniciar sesión</a>
        </div>`;
}

function mostrarCodigoRegistrado(contenedor, codigo, texto, extra, destino, etiquetaDestino) {
    contenedor.innerHTML = `
        <div class="accion-resultado" role="status">
            <h2>Solicitud registrada</h2>
            <p>${texto}</p>
            <p class="accion-codigo-titulo">Tu código de registro</p>
            <p class="accion-codigo">${escaparHtml(codigo)}</p>
            <p class="accion-nota">Guardalo o sacale una captura de pantalla. Avisamos al vendedor y a AquaTrack.</p>
            ${extra || ''}
            <a class="btn btn-principal" href="${destino || 'historial.html'}">${etiquetaDestino || 'Ir a Mis pedidos'}</a>
        </div>`;
}
