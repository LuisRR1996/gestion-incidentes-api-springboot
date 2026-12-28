package com.senati.GestionIncidentesAPI.controller;

import com.senati.GestionIncidentesAPI.model.Incidente;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*") // Permite que el frontend web se conecte sin problemas
@RestController
@RequestMapping("/api/incidentes")
public class IncidenteController {

    private List<Incidente> listaIncidentes = new ArrayList<>();
    private Long contadorId = 1L;

    // 1. POST: Registrar o Complementar un incidente
    @PostMapping
    public ResponseEntity<Incidente> registrar(@RequestBody Incidente nuevoIncidente) {

        // Función auxiliar para limpiar la cadena antes de comparar (quita espacios y puntos finales)
        String ubicacionNueva = nuevoIncidente.getUbicacion() != null ?
                nuevoIncidente.getUbicacion().trim().replaceAll("\\.+$", "") : "";

        String tipoNuevo = nuevoIncidente.getTipo() != null ? nuevoIncidente.getTipo().trim() : "";

        // Lógica de Complemento: Si ya hay un incidente pendiente del mismo tipo en la misma ubicación
        Optional<Incidente> incidenteExistente = listaIncidentes.stream()
                .filter(i -> {
                    String ubiExistente = i.getUbicacion() != null ? i.getUbicacion().trim().replaceAll("\\.+$", "") : "";
                    String tipoExistente = i.getTipo() != null ? i.getTipo().trim() : "";

                    return i.getEstado().equals("Pendiente") &&
                            ubiExistente.equalsIgnoreCase(ubicacionNueva) &&
                            tipoExistente.equalsIgnoreCase(tipoNuevo);
                })
                .findFirst();

        if (incidenteExistente.isPresent()) {
            // Es el mismo evento. Lo complementamos.
            Incidente inc = incidenteExistente.get();
            String descPrevia = inc.getDescripcion() != null ? inc.getDescripcion() : "";
            String descNueva = nuevoIncidente.getDescripcion() != null ? nuevoIncidente.getDescripcion() : "";

            // Verificamos quién complementa para la etiqueta
            String opLlamada = nuevoIncidente.getOperadorLlamada() != null ? nuevoIncidente.getOperadorLlamada() : "Operador";

            // Añadimos el salto de línea y el nuevo texto
            inc.setDescripcion(descPrevia + "\n[Complemento por " + opLlamada + "]: " + descNueva);

            // Si el nuevo reporte trae datos de despacho y el anterior no los tenía o decía "Pendiente", los actualizamos
            if(inc.getUnidadAsignada() == null || inc.getUnidadAsignada().isEmpty() || inc.getUnidadAsignada().equals("Pendiente")){
                inc.setUnidadAsignada(nuevoIncidente.getUnidadAsignada());
                inc.setConductor(nuevoIncidente.getConductor());
            }
            return ResponseEntity.ok(inc);
        }

        // Si es un incidente totalmente nuevo:
        if (nuevoIncidente.getEstado() == null || nuevoIncidente.getEstado().isEmpty()) {
            nuevoIncidente.setEstado("Pendiente");
        }
        nuevoIncidente.setId(contadorId++);
        listaIncidentes.add(nuevoIncidente);
        return ResponseEntity.ok(nuevoIncidente);
    }

    // 2. GET: Listar todos los incidentes
    @GetMapping
    public List<Incidente> listarTodos() {
        return listaIncidentes;
    }

    // 3. GET: Buscar un incidente por ID
    @GetMapping("/{id}")
    public ResponseEntity<Incidente> obtenerPorId(@PathVariable Long id) {
        return listaIncidentes.stream()
                .filter(i -> i.getId().equals(id))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. PUT: Actualizar datos de un incidente (Editar o Cerrar)
    @PutMapping("/{id}")
    public ResponseEntity<Incidente> actualizar(@PathVariable Long id, @RequestBody Incidente incidenteActualizado) {
        for (Incidente i : listaIncidentes) {
            if (i.getId().equals(id)) {
                // Actualizamos todos los campos permitidos
                i.setTipo(incidenteActualizado.getTipo());
                i.setDescripcion(incidenteActualizado.getDescripcion());
                i.setUbicacion(incidenteActualizado.getUbicacion());
                i.setGravedad(incidenteActualizado.getGravedad());
                i.setEstado(incidenteActualizado.getEstado());
                i.setHoraEvento(incidenteActualizado.getHoraEvento());
                i.setHoraRecepcion(incidenteActualizado.getHoraRecepcion());
                i.setHoraFin(incidenteActualizado.getHoraFin());
                i.setOperadorLlamada(incidenteActualizado.getOperadorLlamada());
                i.setOperadorCamara(incidenteActualizado.getOperadorCamara());
                i.setEstadoVisualizacion(incidenteActualizado.getEstadoVisualizacion());
                i.setOperadorRadio(incidenteActualizado.getOperadorRadio());
                i.setSupervisor(incidenteActualizado.getSupervisor());
                i.setUnidadAsignada(incidenteActualizado.getUnidadAsignada());
                i.setConductor(incidenteActualizado.getConductor());
                i.setIntegradoPolicia(incidenteActualizado.getIntegradoPolicia());
                i.setEscaladoA(incidenteActualizado.getEscaladoA());
                i.setNotasExtra(incidenteActualizado.getNotasExtra());

                return ResponseEntity.ok(i);
            }
        }
        return ResponseEntity.notFound().build();
    }

    // 5. DELETE: Eliminar una falsa alarma
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        boolean eliminado = listaIncidentes.removeIf(i -> i.getId().equals(id));
        if (eliminado) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}