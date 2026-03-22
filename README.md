# Sistema de Facturación Electrónica - NubeFact v2.0

Sistema completo de facturación electrónica con TypeScript para emitir comprobantes usando la API de NubeFact. **Soporta boletas con RUC y DNI**.

## Características Principales

### Tipos de Comprobantes
- ✅ **Facturas** (Tipo 01) - Solo RUC
- ✅ **Boletas de Venta** (Tipo 03) - **Acepta RUC y DNI**
- ✅ **Notas de Crédito** (Tipo 07)
- ✅ **Notas de Débito** (Tipo 08)

### Mejoras v2.0
- 🚀 Gestión de paquetes con **pnpm**
- 🔒 Validación completa con **Zod**
- ✅ Validación de RUC y DNI según normativa peruana
- 📝 Sistema de logs configurable
- 🛡️ Manejo robusto de errores con clases personalizadas
- 🔧 Utilidades para cálculos automáticos
- 📊 Helpers para crear items simplificados
- 🎯 Tipado completo con TypeScript
- 🌈 Logs con colores para mejor debugging

## Requisitos

- Node.js >= 16.0.0
- pnpm >= 8.0.0
- Cuenta activa en [NubeFact](https://nubefact.com)

## Instalación

```bash
# Instalar pnpm si no lo tienes
npm install -g pnpm

# Clonar el repositorio
git clone <tu-repositorio>
cd emitir-facturacion

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales de NubeFact
```

## Configuración

1. Obtén tu token de API desde tu panel de NubeFact
2. Copia el archivo `.env.example` a `.env`
3. Completa las credenciales:

```env
NUBEFACT_TOKEN=tu_token_real
NUBEFACT_RUC=tu_ruc_real
LOG_LEVEL=1  # 0=DEBUG, 1=INFO, 2=WARN, 3=ERROR
```

## Uso Rápido

### Ejemplo 1: Emitir Boleta con DNI

```typescript
import { NubefactClient, TIPO_DOCUMENTO } from './index';

const client = new NubefactClient({
  token: 'tu_token',
  ruc: 'tu_ruc'
});

// Crear items con cálculo automático de IGV
const items = [
  NubefactClient.crearItem({
    codigo: 'PROD001',
    descripcion: 'Laptop HP Pavilion',
    cantidad: 1,
    valorUnitario: 2500.0
  })
];

// Calcular totales automáticamente
const totales = NubefactClient.calcularTotalesItems(items);

// Emitir boleta con DNI
const resultado = await client.emitirBoleta({
  serie: 'B001',
  numero: 1,
  cliente_tipo_de_documento: TIPO_DOCUMENTO.DNI,
  cliente_numero_de_documento: '12345678',
  cliente_denominacion: 'Juan Pérez García',
  cliente_direccion: 'Av. Los Pinos 123, Lima',
  cliente_email: 'juan@email.com',
  fecha_de_emision: '2024-03-22',
  moneda: 'PEN',
  porcentaje_de_igv: 18.0,
  ...totales,
  enviar_automaticamente_a_la_sunat: true,
  enviar_automaticamente_al_cliente: true,
  items
});

console.log('Boleta emitida:', resultado.enlace_del_pdf);
```

### Ejemplo 2: Emitir Boleta con RUC

```typescript
// Emitir boleta con RUC (también es válido)
const resultado = await client.emitirBoleta({
  serie: 'B001',
  numero: 2,
  cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
  cliente_numero_de_documento: '20123456789',
  cliente_denominacion: 'MINIMARKET SAC',
  cliente_direccion: 'Jr. Las Flores 456, Lima',
  fecha_de_emision: '2024-03-22',
  moneda: 'PEN',
  porcentaje_de_igv: 18.0,
  ...totales,
  items
});
```

### Ejemplo 3: Emitir Factura (Solo RUC)

```typescript
// Las facturas solo pueden emitirse a clientes con RUC
const resultado = await client.emitirFactura({
  serie: 'F001',
  numero: 1,
  cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
  cliente_numero_de_documento: '20987654321',
  cliente_denominacion: 'CORPORACION TECH SAC',
  cliente_direccion: 'Av. Javier Prado 2050, Lima',
  fecha_de_emision: '2024-03-22',
  fecha_de_vencimiento: '2024-04-22',
  moneda: 'PEN',
  porcentaje_de_igv: 18.0,
  ...totales,
  items
});
```

## Scripts Disponibles

```bash
# Compilar el proyecto
pnpm build

# Compilar en modo watch
pnpm build:watch

# Ejecutar ejemplos
pnpm dev

# Limpiar archivos compilados
pnpm clean

# Verificar tipos sin compilar
pnpm lint
```

## Estructura del Proyecto

```
emitir-facturacion/
├── src/
│   ├── constants.ts          # Constantes del sistema
│   ├── types.ts               # Tipos base (legacy)
│   ├── schemas.ts             # Schemas de validación con Zod
│   ├── utils.ts               # Utilidades y helpers
│   ├── logger.ts              # Sistema de logs
│   ├── errors.ts              # Clases de error personalizadas
│   ├── nubefact-client.ts     # Cliente principal de la API
│   ├── ejemplos.ts            # Ejemplos de uso
│   └── index.ts               # Punto de entrada
├── dist/                      # Archivos compilados
├── .env.example               # Ejemplo de configuración
├── .gitignore
├── tsconfig.json              # Configuración TypeScript
├── package.json               # Dependencias (pnpm)
├── pnpm-lock.yaml             # Lock de pnpm
└── README.md                  # Este archivo
```

## Validaciones Implementadas

### Documentos de Identidad

| Tipo | Código | Validación |
|------|--------|------------|
| DNI | 1 | 8 dígitos numéricos |
| RUC | 6 | 11 dígitos con dígito verificador |
| Carnet Extranjería | 4 | 5-12 caracteres |
| Pasaporte | 7 | 5-12 caracteres |

### Reglas de Negocio

- ✅ Las **facturas** solo pueden emitirse a clientes con **RUC**
- ✅ Las **boletas** pueden emitirse a clientes con **DNI, RUC, Carnet de Extranjería o Pasaporte**
- ✅ Validación automática de series (B para boletas, F para facturas)
- ✅ Cálculo automático de IGV y totales
- ✅ Validación de campos obligatorios

## Tipos de IGV Soportados

| Código | Descripción |
|--------|-------------|
| 1 | Gravado - Operación Onerosa |
| 9 | Inafecto - Operación onerosa |
| 16 | Exonerado - Operación Onerosa |
| 20 | Exportación |
| 21 | Gratuito |

Ver `src/constants.ts` para la lista completa.

## Manejo de Errores

El sistema incluye clases de error específicas:

```typescript
try {
  await client.emitirBoleta(datos);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Error de validación:', error.message);
  } else if (error instanceof AuthenticationError) {
    console.error('Error de autenticación:', error.message);
  } else if (error instanceof SunatError) {
    console.error('Error de SUNAT:', error.message);
    console.error('Código SUNAT:', error.sunatCode);
  }
}
```

## Sistema de Logs

Configurar nivel de log:

```typescript
import { NubefactClient, LogLevel } from './index';

// Niveles: DEBUG, INFO, WARN, ERROR
NubefactClient.setLogLevel(LogLevel.DEBUG);
```

O mediante variable de entorno:
```env
LOG_LEVEL=0  # DEBUG
LOG_LEVEL=1  # INFO (default)
LOG_LEVEL=2  # WARN
LOG_LEVEL=3  # ERROR
```

## Utilidades Incluidas

### Helpers para Items

```typescript
// Crear item con cálculo automático
const item = NubefactClient.crearItem({
  codigo: 'PROD001',
  descripcion: 'Producto',
  cantidad: 10,
  valorUnitario: 100.0,
  tipoIgv: TIPO_IGV.GRAVADO_OPERACION_ONEROSA,
  unidadMedida: UNIDAD_MEDIDA.NIU
});

// Calcular totales de múltiples items
const totales = NubefactClient.calcularTotalesItems([item1, item2]);
// Retorna: { total_gravada, total_igv, total, ... }
```

### Validaciones

```typescript
import { validarRUC, validarDNI, validarDocumento } from './utils';

const esValido = validarRUC('20123456789'); // true/false
const esValidoDNI = validarDNI('12345678'); // true/false

const resultado = validarDocumento(TIPO_DOCUMENTO.DNI, '12345678');
// { valido: true } o { valido: false, error: 'mensaje' }
```

### Formateo

```typescript
import { 
  formatearFecha, 
  formatearMonto,
  numeroALetras 
} from './utils';

const fecha = formatearFecha(new Date()); // '2024-03-22'
const monto = formatearMonto(123.456); // 123.46
const letras = numeroALetras(1234.50); // 'MIL DOSCIENTOS TREINTA Y CUATRO CON 50/100'
```

## Ejemplos Completos

Ejecuta los ejemplos incluidos:

```bash
# Editar src/ejemplos.ts y descomentar los ejemplos que quieras probar
pnpm dev
```

Los ejemplos incluyen:
1. Emitir boleta con DNI
2. Emitir boleta con RUC
3. Emitir factura
4. Emitir nota de crédito
5. Consultar comprobante
6. Validación de documentos

## Documentación de NubeFact

- Web: https://nubefact.com
- Documentación API: https://nubefact.com/integracion
- Soporte: soporte@nubefact.com

## Migración desde v1.0

### Cambios principales:

1. **Gestión de paquetes**: npm → pnpm
2. **Validación**: Manual → Zod schemas
3. **Boletas**: Solo DNI → DNI y RUC
4. **Errores**: Genéricos → Clases específicas
5. **Logs**: Console básico → Sistema configurable

### Actualizar código:

```typescript
// Antes (v1.0)
const resultado = await client.emitirBoleta({
  // ... datos
  operacion: 'generar_comprobante',
  tipo_de_comprobante: '03'
});

// Ahora (v2.0)
const resultado = await client.emitirBoleta({
  // ... datos
  // operacion y tipo_de_comprobante se agregan automáticamente
});
```

## Notas Importantes

- ⚠️ Este es un proyecto de ejemplo educativo
- ✅ Prueba primero en el ambiente de pruebas de NubeFact
- ✅ Los montos deben tener 2 decimales
- ✅ El RUC debe estar dado de alta en SUNAT
- ✅ Las series deben estar configuradas en NubeFact

## Licencia

MIT

## Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## Soporte

Si encuentras algún problema o tienes preguntas:
- Abre un issue en GitHub
- Consulta la documentación de NubeFact
- Revisa los ejemplos incluidos

---

**Desarrollado con ❤️ en TypeScript**
