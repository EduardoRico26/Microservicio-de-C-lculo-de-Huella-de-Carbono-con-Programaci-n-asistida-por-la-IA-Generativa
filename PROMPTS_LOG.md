# Bitácora de prompting iterativo — Carbon Tracker Service

Registro de las instrucciones/prompts principales usados en cada etapa del desarrollo asistido por LLM, y cómo evolucionó el código entre ellas.

## Etapa 1 — Diseño (Chain-of-Thought previo al código)
**Prompt (resumen):** "Antes de escribir código, documenta en DESIGN.md la fórmula final, la tabla de factores de emisión y los casos borde identificados, en no más de 20 líneas."
**Resultado:** [DESIGN.md](DESIGN.md) — fórmula `CO2 = distanciaKm * pesoToneladas * factorBase * factorEficiencia`, tabla de 3 factores base, y lista de 8 casos borde (distancia/peso ≤ 0, tipo no soportado, factor fuera de rango, no-numéricos, JSON malformado, payload grande, errores inesperados).
**Nota:** el paso de diseño se revisó y amplió después (ver Etapa 4) para incluir los límites superiores descubiertos en la revisión de seguridad.

## Etapa 2 — Implementación inicial (arquitectura en capas)
**Prompt (resumen):** "Implementa el microservicio en capas (domain/services/controllers/routes/types) siguiendo SOLID. Error tipado `InvalidCarbonInputError` con código por tipo. Validación estricta. Endpoint POST /api/carbon/calculate con 200/400/500 controlados. Límite de body a 10kb."
**Resultado:**
- `src/types/carbon.types.ts`: tipos de request (`unknown` sin validar) vs. `ValidatedCarbonInput` (seguro), para forzar el paso por validación.
- `src/domain/errors/InvalidCarbonInputError.ts`: clase de error con `code: CarbonErrorCode`.
- `src/domain/carbon.constants.ts`: factores de emisión y rango de eficiencia como constantes documentadas (sin magic numbers sueltos).
- `src/domain/carbon.validator.ts`: función pura que valida cada campo en orden fijo y lanza el código específico correspondiente.
- `src/domain/carbon.calculator.ts`: función pura que aplica la fórmula.
- `src/services/carbon.service.ts`: orquesta validación + cálculo.
- `src/controllers/carbon.controller.ts`: adapta HTTP ↔ dominio, nunca expone `stack` al cliente.
- `src/routes/carbon.routes.ts` + `src/app.ts`: Express con `express.json({ limit: '10kb' })` y manejo explícito de `entity.too.large` / JSON malformado antes del handler genérico de errores.
**Verificación:** `npm run build` sin errores.

## Etapa 3 — Pruebas unitarias e integración
**Prompt (resumen):** "Genera una suite Jest en tests/ que cubra: un caso válido por vehículo, distancia/peso en 0 y negativos, tipo no soportado, factor de eficiencia fuera de rango (ambos límites), y entradas no numéricas/undefined. Ejecuta y confirma que todo pasa; si falla, corrige antes de continuar."
**Resultado:**
- `tests/domain/carbon.calculator.test.ts`: fórmula correcta para cada `VehicleType`, y proporcionalidad del factor de eficiencia.
- `tests/domain/carbon.validator.test.ts`: cada código de error cubierto con casos límite (`0`, negativos, `NaN`, `undefined`, `null`, strings, `Infinity`, tipos no soportados, boundary exacto `0.5`/`1.5`).
- `tests/controllers/carbon.controller.test.ts`: pruebas end-to-end HTTP con `supertest` sobre `createApp()` — 200/400/413, JSON malformado, y verificación explícita de que la respuesta de error nunca contiene un stack trace.
**Resultado de ejecución:** 59/59 pruebas pasaron en la primera corrida (`npm test`); no fue necesario corregir nada en esta etapa.

## Etapa 4 — Revisión crítica (segundo rol: revisor de seguridad/rendimiento)
**Prompt (resumen):** "Actúa como un segundo revisor, más crítico, y haz una revisión de código enfocada en seguridad y rendimiento sobre lo que acabas de construir. Documenta los hallazgos y aplica las correcciones directamente."
**Hallazgos aplicados (detalle en [CODE_REVIEW.md](CODE_REVIEW.md)):**
1. Faltaban cabeceras de seguridad HTTP → se añadió `helmet()`.
2. No había límite de tasa de peticiones (DoS) → se añadió `express-rate-limit` (100 req/min/IP) en `/api`.
3. **Hallazgo más relevante:** `distanceKm`/`weightTonnes` sin cota superior permitían que `distancia * peso * factor` desbordara a `Infinity`, que `JSON.stringify` serializa silenciosamente como `null` — un 200 OK con un resultado incorrecto en vez de un error. Se añadieron `MAX_DISTANCE_KM` y `MAX_WEIGHT_TONNES`, reutilizando los códigos de error existentes.
4. Micro-optimización: se extrajo el factor de redondeo fuera del hot path de cálculo.
**Pruebas añadidas:** overflow numérico, cabeceras de `helmet`, cabeceras de rate-limit.
**Verificación:** `npm run build` y `npm test` re-ejecutados tras cada corrección — 64/64 pruebas pasaron al cierre de la etapa.

## Etapa 5 — Documentación final
**Prompt (resumen):** "Genera PROMPTS_LOG.md (esta bitácora), REFLEXION_CRITICA.md y README.md, documentando el proceso, los riesgos de usar un LLM en este dominio, y las instrucciones de uso del servicio."
**Resultado:** este archivo, más `REFLEXION_CRITICA.md` y `README.md` en la raíz del repo.
