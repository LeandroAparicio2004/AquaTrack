// Pie de página único para todo el sitio.
// Para agregar o quitar un enlace, editá solo la lista de abajo.
(function () {
    const columnas = [
        {
            titulo: 'Empresa',
            enlaces: [
                ['Sobre nosotros', 'sobre-nosotros.html'],
                ['Cómo funciona', 'como-funciona.html'],
                ['Sumate como Vendedor', 'registro.html']
            ]
        },
        {
            titulo: 'Ayuda',
            enlaces: [
                ['Preguntas frecuentes', 'ayuda.html'],
                ['Contacto', 'contacto.html'],
                ['Botón de arrepentimiento', 'arrepentimiento.html'],
                ['Botón de baja', 'baja.html']
            ]
        },
        {
            titulo: 'Legal',
            enlaces: [
                ['Términos y Condiciones', 'terminos.html'],
                ['Política de Privacidad', 'privacidad.html']
            ]
        }
    ];

    const html = `
        <div class="contenedor pie-pagina-superior">
            <div class="pie-pagina-marca">
                <span class="logo"><img class="logo-mini" src="logo.png" alt="">AquaTrack</span>
                <p>Agua a domicilio en Catamarca.</p>
            </div>
            <nav class="pie-pagina-columnas" aria-label="Enlaces del pie de página">
                ${columnas.map(columna => `
                    <div class="pie-pagina-columna">
                        <h3>${columna.titulo}</h3>
                        ${columna.enlaces.map(([texto, destino]) => `<a href="${destino}">${texto}</a>`).join('')}
                    </div>
                `).join('')}
            </nav>
        </div>
        <div class="contenedor pie-pagina-inferior">
            <p>© ${new Date().getFullYear()} AquaTrack — Catamarca, Argentina</p>
        </div>
    `;

    document.querySelectorAll('footer.pie-pagina').forEach(pie => {
        pie.innerHTML = html;
    });
})();
