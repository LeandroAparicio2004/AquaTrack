(async function () {
    const lista = document.getElementById('accion-contenido');
    const DIAS_LIMITE = 10;
    const ETIQUETAS = {
        pendiente: 'Pendiente', asignado: 'Asignado', en_camino: 'En camino', entregado: 'Entregado'
    };

    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
        mostrarSinSesion(lista);
        return;
    }

    const desde = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString();

    const [{ data: pedidos, error }, { data: previas }] = await Promise.all([
        supabaseCliente
            .from('pedidos')
            .select('id, estado, total, creado_en, entregas ( entregada_en ), distribuidoras ( nombre )')
            .eq('cliente_id', usuario.id)
            .neq('estado', 'cancelado')
            .gte('creado_en', desde)
            .order('creado_en', { ascending: false }),
        supabaseCliente
            .from('solicitudes_consumidor')
            .select('pedido_id')
            .eq('tipo', 'arrepentimiento')
    ]);

    if (error) {
        lista.innerHTML = '<p class="accion-vacio">No pudimos cargar tus pedidos. Recargá la página.</p>';
        return;
    }

    const yaSolicitados = new Set((previas || []).map((p) => p.pedido_id));
    const limite = Date.now() - DIAS_LIMITE * 24 * 60 * 60 * 1000;

    const disponibles = (pedidos || []).filter((pedido) => {
        if (yaSolicitados.has(pedido.id)) return false;
        const entregas = (pedido.entregas || []).map((e) => e.entregada_en).filter(Boolean).sort();
        const referencia = entregas.length ? entregas[entregas.length - 1] : pedido.creado_en;
        return new Date(referencia).getTime() >= limite;
    });

    if (disponibles.length === 0) {
        lista.innerHTML = `
            <div class="accion-vacio">
                <p>No tenés pedidos para los que puedas arrepentirte ahora.</p>
                <p class="accion-nota">Solo se puede dentro de los ${DIAS_LIMITE} días desde que recibís el pedido.</p>
                <a class="btn btn-secundario" href="historial.html">Ver mis pedidos</a>
            </div>`;
        return;
    }

    lista.innerHTML = `
        <form id="form-accion" class="accion-form">
            <fieldset class="accion-lista">
                <legend>Elegí el pedido</legend>
                ${disponibles.map((pedido, i) => `
                    <label class="accion-card">
                        <input type="radio" name="pedido" value="${pedido.id}" data-estado="${pedido.estado}" ${i === 0 ? 'checked' : ''}>
                        <span class="accion-card-texto">
                            <strong>${escaparHtml(pedido.distribuidoras?.nombre || 'Distribuidora')}</strong>
                            <span>${formatearFechaCorta(pedido.creado_en)} · ${formatearPesos(pedido.total)} · ${ETIQUETAS[pedido.estado] || pedido.estado}</span>
                        </span>
                    </label>`).join('')}
            </fieldset>
            <label class="accion-campo" for="motivo">Motivo (opcional)</label>
            <textarea id="motivo" rows="3" maxlength="300" placeholder="Cuentanos por que (opcional)"></textarea>
            <p id="accion-error" class="accion-error" role="alert" hidden></p>
            <button type="submit" class="btn btn-principal btn-grande" id="accion-enviar">Arrepentirme de este pedido</button>
        </form>`;

    const formulario = document.getElementById('form-accion');
    const botonEnviar = document.getElementById('accion-enviar');
    const mensajeError = document.getElementById('accion-error');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        mensajeError.hidden = true;

        const elegido = formulario.querySelector('input[name="pedido"]:checked');
        if (!elegido) return;

        if (!confirm('¿Confirmás que querés arrepentirte de este pedido?')) return;

        botonEnviar.disabled = true;
        botonEnviar.textContent = 'Registrando…';

        const { data: codigo, error: errorRegistro } = await supabaseCliente.rpc('registrar_arrepentimiento', {
            p_pedido_id: elegido.value,
            p_motivo: document.getElementById('motivo').value
        });

        if (errorRegistro) {
            mensajeError.textContent = errorRegistro.message || 'No pudimos registrar tu solicitud. Probá de nuevo.';
            mensajeError.hidden = false;
            botonEnviar.disabled = false;
            botonEnviar.textContent = 'Arrepentirme de este pedido';
            return;
        }

        let aviso = '<p class="accion-nota">El vendedor se va a comunicar con vos para coordinar la devolución.</p>';

        // Si el pedido todavía no salió, se cancela para que no se entregue.
        if (elegido.dataset.estado === 'pendiente') {
            const { error: errorCancelar } = await supabaseCliente.rpc('cancelar_pedido_cliente', { p_pedido_id: elegido.value });
            aviso = errorCancelar
                ? aviso
                : '<p class="accion-nota">Tu pedido quedó cancelado y no se va a entregar.</p>';
        }

        mostrarCodigoRegistrado(lista, codigo, 'Registramos tu arrepentimiento.', aviso);
    });
})();
