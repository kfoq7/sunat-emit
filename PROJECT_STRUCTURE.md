# Estructura del Proyecto

```
emitir-facturacion/
├── src/                                    # Código fuente TypeScript
│   ├── constants.ts                        # Constantes del sistema (137 líneas)
│   │   ├── TIPO_DOCUMENTO                 # DNI, RUC, etc.
│   │   ├── TIPO_COMPROBANTE               # Factura, Boleta, etc.
│   │   ├── TIPO_IGV                       # 21 tipos de IGV
│   │   ├── MONEDA                         # PEN, USD, EUR
│   │   ├── UNIDAD_MEDIDA                  # NIU, KGM, HUR, etc.
│   │   ├── TIPO_NOTA_CREDITO              # Motivos de NC
│   │   ├── TIPO_NOTA_DEBITO               # Motivos de ND
│   │   ├── LIMITES                        # Validaciones numéricas
│   │   └── MENSAJES_ERROR                 # Mensajes predefinidos
│   │
│   ├── schemas.ts                          # Validación con Zod (164 líneas)
│   │   ├── ItemSchema                     # Validación de items
│   │   ├── ConfigSchema                   # Validación de config
│   │   ├── ClienteSchema                  # Validación de cliente
│   │   ├── FacturaSchema                  # Schema para facturas (solo RUC)
│   │   ├── BoletaSchema                   # Schema para boletas (RUC y DNI) ⭐
│   │   ├── NotaCreditoSchema              # Schema para NC
│   │   ├── NotaDebitoSchema               # Schema para ND
│   │   └── NubefactResponseSchema         # Schema de respuesta
│   │
│   ├── utils.ts                            # Utilidades (330 líneas)
│   │   ├── validarRUC()                   # Validación con dígito verificador
│   │   ├── validarDNI()                   # Validación de formato
│   │   ├── validarDocumento()             # Validación genérica
│   │   ├── formatearFecha()               # Formato YYYY-MM-DD
│   │   ├── formatearMonto()               # 2 decimales
│   │   ├── calcularIGV()                  # Cálculo de IGV
│   │   ├── calcularPrecioConIGV()         # Precio + IGV
│   │   ├── calcularValorSinIGV()          # Precio - IGV
│   │   ├── calcularTotales()              # Totales por tipo de IGV
│   │   ├── validarSerie()                 # Validación de serie
│   │   ├── validarEmail()                 # Validación de email
│   │   ├── validarClienteParaComprobante()# Reglas de negocio
│   │   ├── numeroALetras()                # Conversión a texto
│   │   ├── sanitizarTexto()               # Limpieza de texto
│   │   ├── formatearDocumento()           # Formato visual
│   │   └── generarCodigoUnico()           # UUID simple
│   │
│   ├── logger.ts                           # Sistema de logs (121 líneas)
│   │   ├── LogLevel                       # Enum: DEBUG, INFO, WARN, ERROR
│   │   ├── Logger                         # Clase principal
│   │   │   ├── debug()                    # Log de debug
│   │   │   ├── info()                     # Log informativo
│   │   │   ├── warn()                     # Log de advertencia
│   │   │   ├── error()                    # Log de error
│   │   │   └── setLevel()                 # Cambiar nivel
│   │   └── logger (instancia global)      # Logger por defecto
│   │
│   ├── errors.ts                           # Manejo de errores (163 líneas)
│   │   ├── NubefactError                  # Error base
│   │   ├── ValidationError                # Error de validación
│   │   ├── AuthenticationError            # Error de auth
│   │   ├── APIError                       # Error de API
│   │   ├── NetworkError                   # Error de red
│   │   ├── SunatError                     # Error de SUNAT
│   │   ├── DocumentValidationError        # Error de documento
│   │   └── ErrorHandler                   # Manejador centralizado
│   │       ├── handle()                   # Procesar error
│   │       ├── handleAxiosError()         # Errores HTTP
│   │       └── handleZodError()           # Errores de validación
│   │
│   ├── nubefact-client.ts                  # Cliente principal (404 líneas)
│   │   └── NubefactClient                 # Clase principal
│   │       ├── constructor()              # Inicialización
│   │       ├── emitirFactura()            # Emitir facturas (solo RUC)
│   │       ├── emitirBoleta()             # Emitir boletas (RUC y DNI) ⭐
│   │       ├── emitirNotaCredito()        # Emitir NC
│   │       ├── emitirNotaDebito()         # Emitir ND
│   │       ├── consultarComprobante()     # Consultar estado
│   │       ├── enviarEmail()              # Enviar por email
│   │       ├── anularComprobante()        # Anular comprobante
│   │       ├── crearItem() [static]       # Helper crear item
│   │       ├── calcularTotalesItems() [static] # Helper totales
│   │       └── setLogLevel() [static]     # Configurar logs
│   │
│   ├── ejemplos.ts                         # Ejemplos completos (367 líneas)
│   │   ├── ejemploBoletaConDNI()          # Ejemplo 1: Boleta + DNI
│   │   ├── ejemploBoletaConRUC()          # Ejemplo 2: Boleta + RUC ⭐
│   │   ├── ejemploFactura()               # Ejemplo 3: Factura
│   │   ├── ejemploNotaCredito()           # Ejemplo 4: NC
│   │   ├── ejemploConsultar()             # Ejemplo 5: Consulta
│   │   ├── ejemploValidacion()            # Ejemplo 6: Validación
│   │   └── main()                         # Función principal
│   │
│   ├── types.ts                            # Tipos legacy (139 líneas)
│   │   ├── NubefactConfig                 # Config del cliente
│   │   ├── ItemDetalle                    # Item de comprobante
│   │   ├── Cliente                        # Datos del cliente
│   │   ├── DocumentoElectronico           # Base de comprobante
│   │   ├── Boleta                         # Tipo Boleta
│   │   ├── Factura                        # Tipo Factura
│   │   ├── NotaCredito                    # Tipo NC
│   │   ├── NotaDebito                     # Tipo ND
│   │   ├── NubefactResponse               # Respuesta de API
│   │   └── NubefactError                  # Error de API
│   │
│   └── index.ts                            # Punto de entrada (7 líneas)
│       └── Exporta todos los módulos
│
├── dist/                                   # Código compilado (JavaScript)
│   ├── constants.js
│   ├── schemas.js
│   ├── utils.js
│   ├── logger.js
│   ├── errors.js
│   ├── nubefact-client.js
│   ├── ejemplos.js
│   ├── types.js
│   ├── index.js
│   └── *.d.ts                             # Archivos de tipos
│
├── node_modules/                           # Dependencias (pnpm)
│   ├── axios/
│   ├── dotenv/
│   ├── zod/
│   ├── @types/
│   └── typescript/
│
├── .env.example                            # Plantilla de configuración
├── .env                                    # Configuración local (git ignored)
├── .gitignore                              # Archivos ignorados por git
├── tsconfig.json                           # Configuración TypeScript
├── package.json                            # Dependencias y scripts
├── pnpm-lock.yaml                          # Lock de dependencias pnpm
│
├── README.md                               # Documentación principal
├── QUICKSTART.md                           # Guía rápida
├── CHANGELOG.md                            # Historial de cambios
├── SUMMARY.md                              # Resumen del proyecto
└── PROJECT_STRUCTURE.md                    # Este archivo
```

## Flujo de Datos

```
┌─────────────────────────────────────────────────────────────┐
│                        Usuario/Aplicación                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      NubefactClient                          │
│  • Recibe datos del comprobante                             │
│  • Valida configuración (token, RUC)                        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     Schemas (Zod)                            │
│  • Valida estructura de datos                               │
│  • Verifica tipos de datos                                  │
│  • Valida campos requeridos                                 │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                        Utils                                 │
│  • Valida RUC/DNI                                           │
│  • Verifica reglas de negocio                               │
│  • Calcula totales e IGV                                    │
│  • Formatea datos                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     Logger                                   │
│  • Registra petición HTTP                                   │
│  • Log de datos enviados                                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  Axios (HTTP Client)                         │
│  • POST a API de NubeFact                                   │
│  • Headers: Authorization, Content-Type                     │
│  • Timeout: 30 segundos                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   API NubeFact                               │
│  • Valida token y permisos                                  │
│  • Genera XML del comprobante                               │
│  • Envía a SUNAT                                            │
│  • Genera PDF y CDR                                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   SUNAT                                      │
│  • Valida XML                                               │
│  • Acepta o rechaza                                         │
│  • Genera CDR                                               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│               Respuesta de NubeFact                          │
│  • aceptada_por_sunat: boolean                              │
│  • enlace_del_pdf: URL                                      │
│  • codigo_hash: string                                      │
│  • errors: string (si hay errores)                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              Logger + Error Handler                          │
│  • Registra respuesta                                       │
│  • Procesa errores si los hay                               │
│  • Lanza excepciones tipadas                                │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                 Usuario/Aplicación                           │
│  • Recibe NubefactResponse                                  │
│  • O recibe error tipado para manejar                       │
└─────────────────────────────────────────────────────────────┘
```

## Dependencias

### Producción
- **axios** (1.6.7): Cliente HTTP para peticiones a la API
- **dotenv** (16.4.4): Carga variables de entorno desde .env
- **zod** (3.22.4): Validación de schemas y tipos runtime

### Desarrollo
- **typescript** (5.3.3): Compilador TypeScript
- **@types/node** (20.11.19): Tipos de Node.js

## Scripts Disponibles

```bash
pnpm build         # Compila TypeScript a JavaScript
pnpm build:watch   # Compila en modo watch (auto-recompila)
pnpm start         # Ejecuta los ejemplos
pnpm dev           # Compila y ejecuta
pnpm clean         # Limpia archivos compilados
pnpm lint          # Verifica tipos sin compilar
```

## Configuración TypeScript

```json
{
  "target": "ES2020",           // JavaScript moderno
  "module": "commonjs",         // Módulos compatibles con Node
  "strict": true,               // Modo estricto
  "esModuleInterop": true,      // Interop con módulos ES
  "outDir": "./dist",           // Salida compilada
  "rootDir": "./src",           // Código fuente
  "declaration": true,          // Genera .d.ts
  "sourceMap": true             // Genera source maps
}
```

## Variables de Entorno

```env
NUBEFACT_TOKEN=         # Token de API (requerido)
NUBEFACT_RUC=           # RUC de la empresa (requerido)
NUBEFACT_BASE_URL=      # URL de la API (opcional)
LOG_LEVEL=              # Nivel de log 0-3 (opcional)
NODE_ENV=               # Entorno: development/production (opcional)
```

## Tamaños Aproximados

- Código fuente: ~65KB
- Código compilado: ~130KB
- node_modules: ~15MB (con pnpm)
- Total del proyecto: ~15MB

---

**Proyecto bien organizado y escalable** 📁
