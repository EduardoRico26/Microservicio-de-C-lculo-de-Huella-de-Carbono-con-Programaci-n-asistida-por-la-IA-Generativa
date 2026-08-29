# Code Review — Seguridad y Rendimiento

Revisión crítica de segunda mano sobre la implementación inicial del Carbon Tracker Service. Cada hallazgo se corrigió directamente en el código (commit `fix: security and overflow hardening from code review`).

## Hallazgos y correcciones

### 1. [Seguridad] Sin cabeceras de seguridad HTTP
Express expone `X-Powered-By: Express` por defecto (fuga de información sobre el stack) y no fijaba cabeceras como `X-Content-Type-Options`.
**Corrección:** se añadió `helmet()` como primer middleware en [src/app.ts](src/app.ts), lo que oculta `X-Powered-By` y fija un set de cabeceras seguras por defecto (CSP, `nosniff`, etc.).

### 2. [Seguridad] Sin límite de peticiones (riesgo de DoS por fuerza bruta)
El límite de 10kb en el body protege contra payloads individuales grandes, pero no contra un cliente enviando miles de requests pequeñas por segundo.
**Corrección:** se añadió `express-rate-limit` (100 req/min por IP) montado sobre el prefijo `/api` en [src/app.ts](src/app.ts).

### 3. [Correctness / Seguridad] Overflow numérico silencioso → `null` en vez de error
`distanceKm` y `weightTonnes` solo se validaban como `> 0` y finitos, sin cota superior. Dos valores individualmente finitos y "válidos" (p. ej. `1e300` cada uno) producen `distanceKm * weightTonnes * factor` = `Infinity`. `JSON.stringify` serializa `Infinity` como `null`, por lo que el cliente recibiría un **200 OK** con `co2Kg: null` en vez de un error — un resultado incorrecto disfrazado de éxito.
**Corrección:** se añadieron cotas superiores `MAX_DISTANCE_KM = 1,000,000` y `MAX_WEIGHT_TONNES = 500,000` (muy por encima de cualquier trayecto de carga real) en [src/domain/carbon.constants.ts](src/domain/carbon.constants.ts), reutilizando los códigos de error existentes `INVALID_DISTANCE`/`INVALID_WEIGHT` (sin introducir códigos nuevos fuera del contrato). Ver pruebas en `tests/domain/carbon.validator.test.ts` y `tests/controllers/carbon.controller.test.ts`.

### 4. [Rendimiento] Recalculo innecesario en cada llamada
`round()` recalculaba `10 ** decimalPlaces` en cada invocación dentro del hot path de cálculo.
**Corrección:** se extrajo a la constante de módulo `CO2_ROUNDING_FACTOR` en [src/domain/carbon.calculator.ts](src/domain/carbon.calculator.ts), calculada una sola vez.

## Revisado y descartado (no requiere cambio)
- **Prototype pollution vía JSON:** no aplica — solo se leen claves fijas y conocidas (`vehicleType`, `weightTonnes`, etc.) por desestructuración explícita; nunca se hace merge/spread genérico del body.
- **ReDoS:** no hay expresiones regulares en el código.
- **Fuga de stack traces:** ya cubierto en la versión inicial (catch-all en el controlador y en el error handler de Express); se añadió una prueba explícita que verifica que la respuesta de error nunca contiene `stack`.
- **CORS:** fuera de alcance — no especificado en los requisitos; se deja como decisión de despliegue/consumidor del servicio.
