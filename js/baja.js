(async function () {
    const lista = document.getElementById('accion-contenido');
    const FRECUENCIAS = { semanal: 'cada semana', quincenal: 'cada 15 días', mensual: 'cada mes' };

    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
        mostrarSinSesion(lista);
        return;
    }

    const { data: suscripciones, error } = await supabaseCliente
        .from('suscripciones')
        .select('id, cantidad, frecuencia, estado, distribuidoras ( nombre ), productos ( nombre, capacidad_litros )')
        .eq('cliente_id', usuario.id)
        .in('estado', ['activa', 'pausada'])
        .order('creado_en', { ascending: false });

    if (error) {
        lista.innerHTML = '<p class="accion-vacio">No pudimos cargar tus suscripciones. Recargá la página.</p>';
        return;
    }

    if (!suscripciones || suscripciones.length === 0) {
        lista.innerHTML = `
            <div class="accion-vacio">
                <p>No tenés suscripciones activas para dar de baja.</p>
                <a class="btn btn-secundario" href="suscripciones.html">Ver mis suscripciones</a>
            </div>`;
        return;
    }

    lista.innerHTML = `
        <form id="form-accion" class="accion-form">
            <fieldset class="accion-lista">
                <legend>Elegí la suscripción</legend>
                ${suscripciones.map((s, i) => `
                    <label class="accion-card">
                        <input type="radio" name="suscripcion" value="${s.id}" ${i === 0 ? 'checked' : ''}>
                        <span class="accion-card-texto">
                            <strong>${escaparHtml(s.productos?.nombre || 'Producto')}${s.productos?.capacidad_litros ? ' · ' + escaparHtml(s.productos.capacidad_litros) + ' L' : ''}</strong>
                            <span>${escaparHtml(s.distribuidoras?.nombre || 'Distribuidora')} · ${s.cantidad} ${s.cantidad === 1 ? 'unidad' : 'unidades'} · ${FRECUENCIAS[s.frecuencia] || s.frecuencia}${s.estado === 'pausada' ? ' · Pausada' : ''}</span>
                        </span>
                    </label>`).join('')}
            </fieldset>
            <label class="accion-campo" for="motivo">Motivo (opcional)</label>
            <textarea id="motivo" rows="3" maxlength="300" placeholder="Cuentanos por que (opcional)"></textarea>
            <p id="accion-error" class="accion-error" role="alert" hidden></p>
            <button type="submit" class="btn btn-principal btn-grande" id="accion-enviar">Dar de baja esta suscripción</button>
        </form>`;

    const formulario = document.getElementById('form-accion');
    const botonEnviar = document.getElementById('accion-enviar');
    const mensajeError = document.getElementById('accion-error');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        mensajeError.hidden = true;

        const elegida = formulario.querySelector('input[name="suscripcion"]:checked');
        if (!elegida) return;

        if (!confirm('¿Confirmás que querés dar de baja esta suscripción?')) return;

        botonEnviar.disabled = true;
        botonEnviar.textContent = 'Dando de baja…';

        const { error: errorCancelar } = await supabaseCliente.rpc('cancelar_suscripcion', {
            p_suscripcion_id: elegida.value
        });

        if (errorCancelar) {
            mensajeError.textContent = 'No pudimos dar de baja la suscripción. Probá de nuevo.';
            mensajeError.hidden = false;
            botonEnviar.disabled = false;
            botonEnviar.textContent = 'Dar de baja esta suscripción';
            return;
        }

        const { data: codigo, error: errorRegistro } = await supabaseCliente.rpc('registrar_baja', {
            p_suscripcion_id: elegida.value,
            p_motivo: document.getElementById('motivo').value
        });

        if (errorRegistro) {
            lista.innerHTML = `
                <div class="accion-resultado" role="status">
                    <h2>Suscripción dada de baja</h2>
                    <p>Tu suscripción quedó cancelada, pero no pudimos generar el código de registro. Escribinos a Soporte si lo necesitás.</p>
                    <a class="btn btn-principal" href="suscripciones.html">Ver mis suscripciones</a>
                </div>`;
            return;
        }

        mostrarCodigoRegistrado(lista, codigo, 'Tu suscripción quedó dada de baja. No se van a generar más entregas.', '', 'suscripciones.html', 'Ir a Suscripciones');
    });
})();
