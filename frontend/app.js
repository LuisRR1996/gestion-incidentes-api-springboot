const API_URL = 'http://localhost:8080/api/incidentes';
let incidentesGlobal = [];
let perfilOperador = "Operador Luis Rojas"; // Perfil por defecto

// 1. Manejo del Perfil
function cambiarPerfil() {
    let nuevoPerfil = prompt("Ingrese el nombre del nuevo operador:", perfilOperador);
    if (nuevoPerfil && nuevoPerfil.trim() !== "") {
        perfilOperador = nuevoPerfil;
        document.getElementById('perfilActual').innerText = perfilOperador;
    }
}

// 2. Autocompletar la hora de recepción al cargar
function setHoraActual() {
    const ahora = new Date();
    document.getElementById('horaRecepcion').value = ahora.toTimeString().slice(0,5);
}

// 3. Obtener incidentes
async function cargarIncidentes() {
    try {
        const respuesta = await fetch(API_URL);
        incidentesGlobal = await respuesta.json();
        renderizarTabla(incidentesGlobal);
    } catch (error) {
        console.error('Error al cargar la API:', error);
    }
}

// 4. Renderizar tabla en pantalla
function renderizarTabla(lista) {
    const tbody = document.getElementById('tablaIncidentes');
    tbody.innerHTML = '';

    if (lista.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Centro de Control sin alertas pendientes.</td></tr>';
        return;
    }

    lista.forEach(inc => {
        let claseEstado = 'estado-pendiente';
        if(inc.estado === 'Atendido') claseEstado = 'estado-atendido';
        if(inc.estado === 'Falsa Alarma') claseEstado = 'estado-falsa';
        
        let detalleDespacho = inc.unidadAsignada ? `${inc.unidadAsignada} (Cond: ${inc.conductor || 'N/A'})` : '<span style="color:#ff4d4d">Sin asignar</span>';
        if (inc.integradoPolicia === 'Sí') detalleDespacho += ' 🚓 [PNP]';
        
        tbody.innerHTML += `
            <tr>
                <td># ${inc.id}</td>
                <td><b>${inc.horaRecepcion || '--:--'}</b><br><small>Op: ${inc.operadorLlamada || 'N/A'}</small></td>
                <td><b>${inc.tipo}</b> <br><small style="color:#9a9a9a">${inc.ubicacion}</small></td>
                <td>${detalleDespacho}<br><small>Escalado: ${inc.escaladoA || 'Ninguno'}</small></td>
                <td class="${claseEstado}">${inc.estado}</td>
                <td>
                    <button class="btn-exito" onclick="abrirModalEdicion(${inc.id})" style="margin-bottom:5px;">Editar / Cerrar</button>
                    <br>
                    <button class="btn-peligro" onclick="eliminarIncidente(${inc.id})">Borrar</button>
                </td>
            </tr>
        `;
    });
}

// 5. Registrar o Complementar (POST)
document.getElementById('formIncidente').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const descripHTML = document.getElementById('descripcion').value || "Sin descripción";
    const telfHTML = document.getElementById('telefonoContribuyente').value;
    const descripcionCompleta = telfHTML ? `[Telf: ${telfHTML}] ${descripHTML}` : descripHTML;

    const nuevoIncidente = {
        tipo: document.getElementById('tipo').value,
        descripcion: descripcionCompleta,
        ubicacion: document.getElementById('ubicacion').value,
        gravedad: document.getElementById('gravedad').value,
        horaEvento: document.getElementById('horaEvento').value || "--:--",
        horaRecepcion: document.getElementById('horaRecepcion').value || "--:--",
        operadorLlamada: perfilOperador,
        // Usamos el operador lógico OR (||) para asignar un valor por defecto si el campo está vacío
        operadorCamara: document.getElementById('operadorCamara').value || "No Registrado",
        estadoVisualizacion: document.getElementById('estadoVisualizacion').value,
        unidadAsignada: document.getElementById('unidadAsignada').value || "Pendiente",
        conductor: document.getElementById('conductor').value || "No Registrado",
        integradoPolicia: document.getElementById('integradoPolicia').value,
        operadorRadio: document.getElementById('operadorRadio').value || "No Registrado",
        supervisor: document.getElementById('supervisor').value || "No Registrado",
        escaladoA: document.getElementById('escaladoA').value
    };

    try {
        const respuesta = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoIncidente)
        });

        if (respuesta.ok) {
            document.getElementById('formIncidente').reset();
            setHoraActual(); // Volver a poner la hora actual tras limpiar
            cargarIncidentes();
            alert("Incidente procesado con éxito.");
        } else {
            alert('Error al registrar en el servidor.');
        }
    } catch (error) {
        console.error('Error:', error);
    }
});

// === LÓGICA DE EDICIÓN Y CIERRE (PUT) ===
let idEdicionActual = null;

function abrirModalEdicion(id) {
    idEdicionActual = id;
    const inc = incidentesGlobal.find(i => i.id === id);
    
    document.getElementById('editId').innerText = id;
    document.getElementById('editUnidad').value = inc.unidadAsignada || '';
    document.getElementById('editEscalado').value = inc.escaladoA || 'Solo Serenazgo';
    document.getElementById('editNotas').value = inc.notasExtra || '';
    document.getElementById('editEstado').value = inc.estado || 'Pendiente';
    document.getElementById('editHoraFin').value = inc.horaFin || '';
    
    // Si se pone en Atendido, sugerir la hora actual
    document.getElementById('editEstado').addEventListener('change', (e) => {
        if(e.target.value === 'Atendido' && !document.getElementById('editHoraFin').value) {
            document.getElementById('editHoraFin').value = new Date().toTimeString().slice(0,5);
        }
    });
    
    document.getElementById('modalEdicion').style.display = 'block';
}

function cerrarModalEdicion() {
    document.getElementById('modalEdicion').style.display = 'none';
    idEdicionActual = null;
}

async function guardarEdicion() {
    if(!idEdicionActual) return;
    
    const incOriginal = incidentesGlobal.find(i => i.id === idEdicionActual);
    
    // Anexamos nota indicando quién editó
    let notaAdicional = document.getElementById('editNotas').value;
    if (notaAdicional && notaAdicional !== incOriginal.notasExtra) {
        notaAdicional = `[Editado por ${perfilOperador}]: ${notaAdicional}`;
    }

    incOriginal.unidadAsignada = document.getElementById('editUnidad').value;
    incOriginal.escaladoA = document.getElementById('editEscalado').value;
    incOriginal.notasExtra = notaAdicional;
    incOriginal.estado = document.getElementById('editEstado').value;
    incOriginal.horaFin = document.getElementById('editHoraFin').value;

    try {
        await fetch(`${API_URL}/${idEdicionActual}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incOriginal)
        });
        cerrarModalEdicion();
        cargarIncidentes();
    } catch (error) {
        console.error('Error al actualizar:', error);
    }
}

// 6. Eliminar (DELETE)
async function eliminarIncidente(id) {
    if (!confirm('¿Descartar este reporte permanentemente?')) return;
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        cargarIncidentes();
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// 7. Exportar a Excel (Formato Profesional)
function exportarExcel() {
    if (incidentesGlobal.length === 0) {
        alert("No hay incidentes para exportar.");
        return;
    }

    // 1. Mapear y ordenar los datos para que el Excel tenga cabeceras legibles y un orden lógico
    const datosFormateados = incidentesGlobal.map(inc => ({
        "ID": inc.id,
        "Estado": inc.estado,
        "Hora Recepción": inc.horaRecepcion || "-",
        "Hora Evento": inc.horaEvento || "-",
        "Hora Fin": inc.horaFin || "-",
        "Tipo Incidente": inc.tipo,
        "Ubicación": inc.ubicacion,
        "Gravedad": inc.gravedad,
        "Descripción Inicial": inc.descripcion || "-",
        "Unidad Asignada": inc.unidadAsignada || "-",
        "Conductor": inc.conductor || "-",
        "Integrado PNP": inc.integradoPolicia || "No",
        "Escalado A": inc.escaladoA || "-",
        "Operador de Llamada": inc.operadorLlamada || "-",
        "Op. Cámara": inc.operadorCamara || "-",
        "Visualización": inc.estadoVisualizacion || "-",
        "Op. Radio": inc.operadorRadio || "-",
        "Supervisor": inc.supervisor || "-",
        "Notas Extra (Cierre/Edición)": inc.notasExtra || "-"
    }));

    // 2. Crear la hoja de cálculo
    const hoja = XLSX.utils.json_to_sheet(datosFormateados);

    // 3. Ajustar el ancho de las columnas automáticamente
    const wscols = [
        { wch: 5 },  // ID
        { wch: 12 }, // Estado
        { wch: 15 }, // Hora Recepción
        { wch: 15 }, // Hora Evento
        { wch: 12 }, // Hora Fin
        { wch: 22 }, // Tipo Incidente
        { wch: 35 }, // Ubicación
        { wch: 12 }, // Gravedad
        { wch: 50 }, // Descripción Inicial (Ancho)
        { wch: 20 }, // Unidad Asignada
        { wch: 15 }, // Conductor
        { wch: 15 }, // Integrado PNP
        { wch: 20 }, // Escalado A
        { wch: 25 }, // Operador Llamada
        { wch: 20 }, // Op Cámara
        { wch: 25 }, // Visualización
        { wch: 20 }, // Op Radio
        { wch: 20 }, // Supervisor
        { wch: 60 }  // Notas Extra (Muy ancho)
    ];
    hoja['!cols'] = wscols;

    // 4. Crear el libro y exportar
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Incidentes_VMT");
    XLSX.writeFile(libro, "Reporte_Diario_VMT.xlsx");
}

// Inicialización
setHoraActual();
cargarIncidentes();