# Agente Contable Venezuela

Asistente conversacional para contadores venezolanos. Resuelve cálculos fiscales, laborales y financieros en lenguaje natural, usando LangChain + TypeScript.

## Requisitos

- Node.js >= 20
- npm >= 10
- API Key de [OpenRouter](https://openrouter.ai)

## Configuración

1. Copia el archivo de entorno y completa tu API key:

```bash
cp env.local.example env.local
```

Edita `env.local`:

```env
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_TEMPERATURE=0
OPENROUTER_APP_TITLE=Agente Contable Venezuela
```

2. Instala dependencias:

```bash
npm install
```

## Uso

```bash
# Pregunta directa
npm run dev "¿Cuánto es el IVA de una factura de Bs. 50.000?"

# Sin argumento usa la pregunta de ejemplo por defecto
npm run dev
```

### Ejemplos de preguntas

```
"Convierte 200 USD a Bolívares con tasa 36"
"Calcula el IVA general de Bs. 80.000 y la retención del 75%"
"¿Cuánto es el IGTF si pago 500 USD a un proveedor?"
"Calcula el ISLR de alguien que ganó Bs. 850.000 este año, la UT vale 9 Bs."
"Nomina de un empleado con salario Bs. 10.000, muéstrame el costo patronal"
"Deprecia un vehículo que costó Bs. 200.000, valor residual Bs. 20.000, vida útil 5 años"
"¿Cuánto interés genera Bs. 50.000 al 18% anual en 6 meses?"
```

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Ejecuta el agente en modo desarrollo |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Ejecuta la versión compilada |
| `npm test` | Corre los tests (17 tests) |
| `npm run test:watch` | Tests en modo watch |
| `npm run lint` | Verifica el estilo de código |
| `npm run typecheck` | Valida tipos sin compilar |

## Herramientas disponibles

### 1. `convertir_divisa`

Convierte montos entre USD, EUR, COP y VES (Bolívares). La tasa de cambio la indica el usuario ya que el agente no se conecta a internet.

**Parámetros:**
- `monto` — monto a convertir
- `de` — moneda origen (USD, EUR, COP, VES, Bs)
- `a` — moneda destino
- `tasa` — tasa de cambio actual (1 unidad origen = N unidades destino)

**Ejemplo:** _"Convierte 100 USD a Bs con tasa 36"_

---

### 2. `calcular_iva`

Calcula el IVA venezolano. Puede calcular desde la base imponible o extraer el IVA de un precio que ya lo incluye.

**Alícuotas:**
| Tipo | Tasa |
|------|------|
| `general` | 16% |
| `reducido` | 8% (alimentos, medicamentos) |
| `exento` | 0% |
| `lujo` | 31% (bienes suntuarios) |

**Parámetros:**
- `monto` — monto en Bs.
- `tipo` — alícuota a aplicar (default: `general`)
- `montoIncluyeIva` — `true` para extraer el IVA de un precio con IVA incluido

**Ejemplo:** _"¿Cuánto es el IVA de una factura de Bs. 50.000?"_

---

### 3. `calcular_igtf`

Calcula el IGTF (Impuesto a las Grandes Transacciones Financieras) sobre pagos realizados en divisas, criptomonedas o metales preciosos en Venezuela.

**Tasas:**
| Contribuyente | Tasa |
|---------------|------|
| Persona natural | 2% |
| Persona jurídica domiciliada | 2% |
| Persona jurídica no domiciliada | 3% |

**Parámetros:**
- `monto` — monto de la transacción
- `tipoContribuyente` — tipo del pagador
- `moneda` — moneda de la transacción (USD, EUR, USDT, etc.)

**Ejemplo:** _"Calcula el IGTF si pago 1.000 USD a un proveedor"_

---

### 4. `calcular_islr`

Calcula el ISLR para personas naturales usando la Tarifa N°1 de la LISLR. Aplica los tramos progresivos en Unidades Tributarias e incluye la deducción personal estándar de 774 UT.

**Tramos (Tarifa N°1):**
| Enriquecimiento gravable | % | Sustraendo |
|--------------------------|---|------------|
| Hasta 1.000 UT | 6% | 0 UT |
| 1.001 – 1.500 UT | 9% | 15 UT |
| 1.501 – 2.000 UT | 12% | 30 UT |
| 2.001 – 2.500 UT | 16% | 60 UT |
| 2.501 – 3.000 UT | 20% | 100 UT |
| 3.001 – 4.000 UT | 24% | 220 UT |
| 4.001 – 6.000 UT | 29% | 620 UT |
| Más de 6.000 UT | 34% | 920 UT |

**Parámetros:**
- `enriquecimientoNeto` — enriquecimiento neto anual del contribuyente
- `enUT` — `true` si el monto ya está en UT, `false` si está en Bs.
- `valorUT` — valor actual de la UT en Bs. (opcional, se usa valor por defecto si no se indica)

**Ejemplo:** _"Calcula el ISLR de alguien que ganó 2.000 UT este año"_

---

### 5. `calcular_retenciones`

Calcula retenciones de IVA y de ISLR según la normativa venezolana (Providencias SENIAT).

**Retenciones de IVA:**
| Tipo | Descripción |
|------|-------------|
| `iva_75` | 75% del IVA facturado (contribuyentes especiales) |
| `iva_100` | 100% del IVA facturado |

**Retenciones de ISLR por actividad:**
| Tipo | Tasa |
|------|------|
| `honorarios_profesionales` | 3% |
| `servicios` | 2% |
| `arrendamiento_inmueble` | 5% |
| `arrendamiento_mueble` | 3% |
| `comisiones_mercantiles` | 3% |
| `publicidad_propaganda` | 1% |
| `transporte_carga` | 1% |
| `construccion` | 2% |
| `compra_fondos_comercio` | 3% |
| `islr_personalizado` | porcentaje libre |

**Ejemplo:** _"Retención del 75% de IVA sobre una factura de Bs. 100.000"_

---

### 6. `calcular_nomina`

Calcula la nómina mensual venezolana con todas las deducciones legales y beneficios.

**Deducciones del empleado:**
| Concepto | % |
|----------|---|
| SSO (Seguro Social Obligatorio) | 4% |
| FAOV / BANAVIH | 1% |
| INCES (sobre utilidades) | 0.5% |

**Aportes patronales:**
| Concepto | % |
|----------|---|
| SSO patronal (riesgo mínimo) | 9% |
| FAOV patronal | 2% |
| INCES patronal | 2% |

**Parámetros:**
- `salarioBase` — salario base mensual en Bs.
- `diasUtilidades` — días de utilidades (mínimo legal: 15 días)
- `diasVacaciones` — días de vacaciones (se calcula por años de servicio si no se indica)
- `mesesServicio` — meses trabajados (para cálculo automático de vacaciones)
- `cargoPatronal` — `true` para ver aportes patronales y costo total empresa

**Ejemplo:** _"Nómina de empleado con salario Bs. 15.000, 5 años de servicio, incluye carga patronal"_

---

### 7. `calcular_unidad_tributaria`

Convierte montos entre Bolívares y Unidades Tributarias (UT). El valor de la UT lo publica el SENIAT en Gaceta Oficial.

**Parámetros:**
- `monto` — monto a convertir
- `operacion` — `"aUT"` para Bs → UT, `"deUT"` para UT → Bs
- `valorUT` — valor actual de la UT en Bs. (opcional)

**Ejemplo:** _"¿Cuántas UT son Bs. 45.000 si la UT vale 9 Bs.?"_

---

### 8. `calcular_depreciacion`

Calcula la depreciación de activos fijos con tres métodos. Genera tabla completa por años.

**Métodos:**
| Método | Descripción |
|--------|-------------|
| `linea_recta` | Cuota fija anual: (Costo − VR) / Vida útil |
| `suma_digitos` | Mayor depreciación los primeros años |
| `doble_declinante` | Porcentaje doble sobre valor en libros |

**Parámetros:**
- `costo` — costo de adquisición del activo en Bs.
- `valorResidual` — valor residual al final de la vida útil
- `vidaUtil` — vida útil en años
- `metodo` — método de depreciación (default: `linea_recta`)
- `año` — año específico del que se quiere el detalle (opcional)

**Ejemplo:** _"Deprecia un equipo que costó Bs. 120.000, residual Bs. 0, vida útil 3 años, método suma de dígitos"_

---

### 9. `calcular_interes`

Calcula intereses simples o compuestos con flexibilidad de unidad de tiempo y período de capitalización.

**Fórmulas:**
- Interés simple: `I = C × r × t`
- Interés compuesto: `M = C × (1 + r/n)^(n×t)`

**Parámetros:**
- `capital` — capital o monto inicial en Bs.
- `tasaAnual` — tasa de interés anual en % (ej: `12` para 12%)
- `tiempo` — duración del período
- `unidadTiempo` — `"dias"`, `"meses"` o `"años"`
- `tipo` — `"simple"` o `"compuesto"`
- `periodosCap` — períodos de capitalización por año (1=anual, 2=semestral, 4=trimestral, 12=mensual, 365=diario)

**Ejemplo:** _"¿Cuánto interés compuesto mensual genera Bs. 50.000 al 24% anual en 18 meses?"_

---

### 10. `calculadora`

Evalúa expresiones matemáticas libres. Se usa como fallback cuando ninguna otra herramienta aplica.

**Parámetros:**
- `expresion` — expresión matemática (soporta `+`, `-`, `*`, `/`, `**`, `%`)

**Ejemplo:** _"¿Cuánto es (85.000 - 12.500) / 3?"_

---

## Estructura del proyecto

```
agente-contable-venezuela/
├── src/
│   ├── index.ts                          # Entry point CLI
│   ├── config/
│   │   └── env.ts                        # Validación de variables de entorno (Zod)
│   └── agent/
│       ├── model.ts                      # Configuración del modelo LLM
│       ├── prompt.ts                     # System prompt en español venezolano
│       ├── createAgent.ts                # Composición del agente y herramientas
│       ├── runAgent.ts                   # Interfaz de ejecución (inyección de dependencias)
│       └── tools/
│           ├── convertirDivisa.ts
│           ├── calcularIva.ts
│           ├── calcularIgtf.ts
│           ├── calcularIslr.ts
│           ├── calcularRetenciones.ts
│           ├── calcularNomina.ts
│           ├── calcularUnidadTributaria.ts
│           ├── calcularDepreciacion.ts
│           ├── calcularInteres.ts
│           └── calculadora.ts
├── tests/
│   ├── calcularIva.test.ts
│   ├── convertirDivisa.test.ts
│   ├── calcularNomina.test.ts
│   ├── calcularInteres.test.ts
│   └── calcularDepreciacion.test.ts
├── package.json
├── tsconfig.json
├── eslint.config.js
└── env.local                             # Variables de entorno (no se sube al repo)
```

## Notas legales

- Los porcentajes de IVA, IGTF, SSO, FAOV e INCES están basados en la normativa vigente al momento del desarrollo. Verifica siempre con la Gaceta Oficial más reciente.
- El valor de la Unidad Tributaria (UT) cambia periódicamente por resolución del SENIAT.
- Este agente es una herramienta de apoyo. Las declaraciones oficiales deben realizarse a través del portal del SENIAT.
