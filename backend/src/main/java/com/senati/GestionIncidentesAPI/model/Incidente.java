package com.senati.GestionIncidentesAPI.model;

public class Incidente {
    private Long id;

    // 1. Datos del evento
    private String tipo;
    private String descripcion;
    private String ubicacion;
    private String gravedad;
    private String estado;

    // 2. Tiempos
    private String horaEvento;
    private String horaRecepcion;
    private String horaFin;

    // 3. Personal Involucrado
    private String operadorLlamada;
    private String operadorCamara;
    private String estadoVisualizacion; // Ej: "Óptima", "Bloqueo visual", "Cámara inoperativa"
    private String operadorRadio;
    private String supervisor;

    // 4. Despacho y Escalamiento
    private String unidadAsignada; // Ej: Serenazgo Móvil 05, Grupo GIR
    private String conductor;
    private String integradoPolicia; // "Sí" o "No"
    private String escaladoA; // Ej: "Ninguno", "Comisaría", "Bomberos"

    // 5. Detalles extra post-cierre
    private String notasExtra;

    public Incidente() {
    }

    // --- GETTERS Y SETTERS GENERADOS ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getUbicacion() { return ubicacion; }
    public void setUbicacion(String ubicacion) { this.ubicacion = ubicacion; }

    public String getGravedad() { return gravedad; }
    public void setGravedad(String gravedad) { this.gravedad = gravedad; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getHoraEvento() { return horaEvento; }
    public void setHoraEvento(String horaEvento) { this.horaEvento = horaEvento; }

    public String getHoraRecepcion() { return horaRecepcion; }
    public void setHoraRecepcion(String horaRecepcion) { this.horaRecepcion = horaRecepcion; }

    public String getHoraFin() { return horaFin; }
    public void setHoraFin(String horaFin) { this.horaFin = horaFin; }

    public String getOperadorLlamada() { return operadorLlamada; }
    public void setOperadorLlamada(String operadorLlamada) { this.operadorLlamada = operadorLlamada; }

    public String getOperadorCamara() { return operadorCamara; }
    public void setOperadorCamara(String operadorCamara) { this.operadorCamara = operadorCamara; }

    public String getEstadoVisualizacion() { return estadoVisualizacion; }
    public void setEstadoVisualizacion(String estadoVisualizacion) { this.estadoVisualizacion = estadoVisualizacion; }

    public String getOperadorRadio() { return operadorRadio; }
    public void setOperadorRadio(String operadorRadio) { this.operadorRadio = operadorRadio; }

    public String getSupervisor() { return supervisor; }
    public void setSupervisor(String supervisor) { this.supervisor = supervisor; }

    public String getUnidadAsignada() { return unidadAsignada; }
    public void setUnidadAsignada(String unidadAsignada) { this.unidadAsignada = unidadAsignada; }

    public String getConductor() { return conductor; }
    public void setConductor(String conductor) { this.conductor = conductor; }

    public String getIntegradoPolicia() { return integradoPolicia; }
    public void setIntegradoPolicia(String integradoPolicia) { this.integradoPolicia = integradoPolicia; }

    public String getEscaladoA() { return escaladoA; }
    public void setEscaladoA(String escaladoA) { this.escaladoA = escaladoA; }

    public String getNotasExtra() { return notasExtra; }
    public void setNotasExtra(String notasExtra) { this.notasExtra = notasExtra; }
}