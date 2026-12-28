# Sistema de Gestión de Incidentes y Panel de Vigilancia — API REST & Web

Aplicación web orientada a centros de control y monitoreo de seguridad ciudadana (*Central de Operaciones*), compuesta por una API REST en **Java 17 y Spring Boot** y un panel de vigilancia web desacoplado en **HTML5, CSS3 y JavaScript**.

Permite registrar reportes de incidentes, consolidar llamadas repetidas sobre un mismo evento en curso, asignar unidades de despacho, hacer seguimiento por operadores (llamada, cámara, radio y supervisor) y cerrar o descartar falsas alarmas.

---

## 1. Resumen técnico del sistema

| Aspecto | Detalle |
| :--- | :--- |
| Lenguaje y framework | Java 17 + Spring Boot 4.1.2 (`spring-boot-starter-webmvc`, `spring-boot-devtools`) |
| Arquitectura | API REST (`@RestController`) con CORS habilitado + cliente web estático (Fetch API) |
| Almacenamiento | Persistencia en memoria (`ArrayList<Incidente>`) con ID autoincremental |
| Regla de negocio destacada | Consolidación automática de incidentes: si ingresa un reporte con igual `tipo` y `ubicacion` en estado `Pendiente`, se complementa la descripción y se actualiza el despacho en vez de crear un duplicado |
| Trazabilidad operativa | Registro de `operadorLlamada`, `operadorCamara`, `operadorRadio`, `supervisor`, `unidadAsignada`, `conductor`, `integradoPolicia` y `escaladoA` |
| Puerto por defecto | `8080` (`http://localhost:8080/api/incidentes`) |

---

## 2. Requisitos

| Componente | Versión recomendada | Notas |
| :--- | :--- | :--- |
| Java (JDK) | 17 o superior | Necesario para compilar y ejecutar el backend con Maven Wrapper |
| Navegador web | Chrome / Edge / Firefox | Para abrir `frontend/index.html` y operar el panel de vigilancia |
| Postman (opcional) | Última versión | Útil para probar directamente los endpoints JSON |

> **Sin base de datos externa:** El proyecto no requiere configurar SQL Server ni archivos `.env`; inicia listo para pruebas inmediatas.

---

## 3. Cómo ejecutar el proyecto

### 3.1. Levantar el backend (Spring Boot)

Abre una terminal dentro de la carpeta `backend/` y ejecuta el Maven Wrapper incluido:

**En Windows (PowerShell o CMD):**
```bash
.\mvnw.cmd spring-boot:run
```

**En Git Bash / Linux / macOS:**
```bash
./mvnw spring-boot:run
```

*(También puedes abrir la carpeta `backend/` en IntelliJ IDEA y ejecutar la clase `GestionIncidentesApiApplication.java`.)*

La API quedará activa en `http://localhost:8080/api/incidentes`.

### 3.2. Abrir el panel web de vigilancia

Abre el archivo `frontend/index.html` directamente en tu navegador (o usando la extensión *Live Server* de VS Code). El panel se conectará automáticamente a la API local gracias a la configuración `@CrossOrigin(origins = "*")`.

---

## 4. Endpoints y ejemplo de uso

Ruta base: `http://localhost:8080/api/incidentes`

| Método | Ruta | Código de respuesta | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/incidentes` | `200 OK` | Registra un nuevo incidente (estado inicial `Pendiente`) o complementa uno existente si coincide `tipo` y `ubicacion` |
| `GET` | `/api/incidentes` | `200 OK` | Lista todos los incidentes registrados en memoria |
| `GET` | `/api/incidentes/{id}` | `200 OK` / `404 Not Found` | Consulta el detalle de un incidente por su ID |
| `PUT` | `/api/incidentes/{id}` | `200 OK` / `404 Not Found` | Actualiza campos operativos, asigna unidades o cierra el incidente |
| `DELETE` | `/api/incidentes/{id}` | `204 No Content` / `404 Not Found` | Elimina un registro (por ejemplo, una falsa alarma) |

Ejemplo de cuerpo JSON para `POST /api/incidentes`:

```json
{
  "tipo": "Robo al paso",
  "descripcion": "Reporte inicial de ciudadano en esquina principal",
  "ubicacion": "Av. Principal cuadra 4",
  "gravedad": "Alta",
  "horaEvento": "14:20",
  "horaRecepcion": "14:22",
  "operadorLlamada": "Op. Rojas",
  "unidadAsignada": "Movil-04",
  "conductor": "J. Perez"
}
```

---

## 5. Estructura del repositorio

```text
gestion-incidentes-api-springboot/
├── backend/                                              # API REST en Spring Boot
│   ├── src/main/java/com/senati/GestionIncidentesAPI/
│   │   ├── controller/IncidenteController.java           # Endpoints CRUD y lógica de complemento automático
│   │   ├── model/Incidente.java                          # Entidad de dominio del incidente
│   │   └── GestionIncidentesApiApplication.java          # Clase principal de arranque
│   ├── src/main/resources/application.properties         # Nombre de la aplicación (puerto por defecto 8080)
│   └── pom.xml                                           # Dependencias Maven (Java 17, Spring Web MVC, DevTools)
├── frontend/                                             # Panel de vigilancia web desacoplado
│   ├── index.html                                        # Interfaz del panel de monitoreo y formularios
│   ├── app.js                                            # Consumo de la API REST con Fetch API
│   └── style.css                                         # Estilos del tablero
├── .gitignore                                            # Exclusión de compilados (target/), IDE (.idea/) y temporales
└── README.md                                             # Documentación del proyecto
```

---

## 6. Limitaciones conocidas

- Los incidentes se almacenan en memoria (`ArrayList`), por lo que al reiniciar el servidor backend los registros se restablecen.
- La API está orientada a entorno de demostración local y no implementa capa de autenticación ni base de datos persistente.

---

## 7. Solución de problemas

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| Error `Port 8080 was already in use` al iniciar | Otro servicio Spring Boot o proceso ocupa el puerto `8080` | Detén el otro proceso o agrega `server.port=8081` en `application.properties` (actualizando la URL en `frontend/app.js`) |
| El panel web no muestra ni guarda incidentes | El backend no está corriendo | Verifica en consola que `GestionIncidentesApiApplication` haya iniciado en `http://localhost:8080` |
| Error al ejecutar `./mvnw` por versión de Java | JDK inferior a 17 configurado en `JAVA_HOME` | Instala JDK 17+ y verifica con `java -version` |

---

## 8. Autor

**Luis Eloy Rojas Ramos** — Estudiante de Ingeniería de Software con Inteligencia Artificial (SENATI).