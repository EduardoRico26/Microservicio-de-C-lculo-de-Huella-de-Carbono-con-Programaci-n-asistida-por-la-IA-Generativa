# Carbon Tracker Service

Microservicio backend para **EcoLogistics** que calcula la huella de carbono (CO2 emitido, en kg) de un trayecto de transporte de carga, a partir del tipo de vehículo, el peso de la carga, la distancia recorrida y un factor de eficiencia operativa.

Construido con **Node.js + TypeScript + Express**, en arquitectura por capas (domain / services / controllers / routes / types) y probado con **Jest** + **Supertest**.

## Fórmula

```
CO2(kg) = distanciaKm * pesoToneladas * factorEmisionBase(vehiculo) * factorEficiencia
```

| Tipo de vehículo | Factor base (kg CO2/tonelada-km) |
|---|---|
| DIESEL   | 0.162 |
| HYBRID   | 0.090 |
| ELECTRIC | 0.045 |

`factorEficiencia` debe estar en `[0.5, 1.5]` (`1.0` = estándar). Ver [DESIGN.md](DESIGN.md) para el detalle de casos borde y [CODE_REVIEW.md](CODE_REVIEW.md) para las correcciones de seguridad aplicadas.

## Instalación

Requiere Node.js 18+ (probado con Node 24).

```bash
npm install
```

## Ejecución

```bash
# Desarrollo (recarga automática con ts-node-dev)
npm run dev

# Producción: compila TypeScript a dist/ y ejecuta el resultado
npm run build
npm start
```

Por defecto el servidor escucha en el puerto `3000` (configurable con la variable de entorno `PORT`).

## Pruebas

```bash
npm test
```

Ejecuta la suite de Jest (pruebas unitarias de dominio + pruebas de integración HTTP con Supertest).

## Endpoint

### `POST /api/carbon/calculate`

**Request:**

```json
{
  "vehicleType": "DIESEL",
  "weightTonnes": 10,
  "distanceKm": 100,
  "efficiencyFactor": 1.0
}
```

**Response `200 OK`:**

```json
{
  "co2Kg": 162,
  "breakdown": {
    "distanceKm": 100,
    "weightTonnes": 10,
    "baseEmissionFactor": 0.162,
    "efficiencyFactor": 1,
    "vehicleType": "DIESEL"
  }
}
```

**Response `400 Bad Request`** (validación fallida, por ejemplo `distanceKm: -5`):

```json
{
  "code": "INVALID_DISTANCE",
  "message": "distanceKm must be a finite number greater than 0 and at most 1000000."
}
```

Códigos de error posibles: `INVALID_DISTANCE`, `INVALID_WEIGHT`, `INVALID_VEHICLE_TYPE`, `INVALID_EFFICIENCY_FACTOR`.

Otros errores controlados: `413 Payload Too Large` (body > 10kb), `500 Internal Server Error` (fallo inesperado, sin exponer detalles internos).

### `GET /health`

Chequeo de salud simple, devuelve `{ "status": "ok" }`.

## Estructura de carpetas

```
src/
  app.ts                        # Bootstrap de Express: middlewares, seguridad, manejo de errores
  types/
    carbon.types.ts             # Tipos e interfaces compartidos
  domain/                       # Lógica de negocio pura, sin dependencias de Express
    carbon.constants.ts         # Factores de emisión y límites, documentados
    carbon.validator.ts         # Validación estricta de entradas
    carbon.calculator.ts        # Aplicación de la fórmula
    errors/
      InvalidCarbonInputError.ts
  services/
    carbon.service.ts           # Orquesta validación + cálculo
  controllers/
    carbon.controller.ts        # Traduce HTTP <-> dominio
  routes/
    carbon.routes.ts            # Definición de endpoints
tests/
  domain/                       # Pruebas unitarias de validación y cálculo
  controllers/                  # Pruebas de integración HTTP
DESIGN.md                       # Diseño previo a la implementación
CODE_REVIEW.md                  # Revisión de seguridad/rendimiento y correcciones aplicadas
PROMPTS_LOG.md                  # Bitácora del proceso de desarrollo asistido por LLM
REFLEXION_CRITICA.md            # Reflexión sobre ventajas y riesgos de usar un LLM en este dominio
```
