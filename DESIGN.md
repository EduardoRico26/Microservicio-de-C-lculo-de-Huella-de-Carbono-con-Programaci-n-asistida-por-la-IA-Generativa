# Diseño — Carbon Tracker Service

## Fórmula
```
CO2(kg) = distanciaKm * pesoToneladas * factorEmisionBase(vehiculo) * factorEficiencia
```
`breakdown` en la respuesta expone cada operando usado, para trazabilidad del cálculo.

## Tabla de factores de emisión base (kg CO2 / tonelada-km)
| Tipo de vehículo | Factor base |
|---|---|
| DIESEL   | 0.162 |
| HYBRID   | 0.090 |
| ELECTRIC | 0.045 |

Rango válido de `factorEficiencia`: `[0.5, 1.5]` (1.0 = estándar).
Límites superiores (añadidos en revisión de seguridad, ver CODE_REVIEW.md): `distanciaKm ≤ 1,000,000`, `pesoToneladas ≤ 500,000`, para evitar overflow a `Infinity` (que `JSON.stringify` serializa como `null`).

## Casos borde identificados
- `distanciaKm <= 0` (incluye 0 y negativos) → `INVALID_DISTANCE`.
- `pesoToneladas <= 0` (incluye 0 y negativos) → `INVALID_WEIGHT`.
- `tipoVehiculo` fuera de `{DIESEL, HYBRID, ELECTRIC}` (incluye minúsculas, vacío, otros strings) → `INVALID_VEHICLE_TYPE`.
- `factorEficiencia` fuera de `[0.5, 1.5]` (por debajo o por encima) → `INVALID_EFFICIENCY_FACTOR`.
- Valores no numéricos: `NaN`, `undefined`, `null`, strings numéricos, `Infinity` → tratados como inválidos en el campo correspondiente, nunca coeraccionados implícitamente.
- Body JSON mal formado o campos faltantes → 400 antes de llegar al dominio.
- Payload JSON excesivo (>10kb) → rechazado a nivel de middleware (413/400), no llega al controlador.
- Errores no anticipados (bugs, fallos internos) → 500 genérico, sin exponer stack trace ni detalles internos al cliente.
