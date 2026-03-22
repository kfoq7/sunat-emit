# Guía Rápida de Inicio

Esta guía te ayudará a emitir tu primer comprobante en menos de 5 minutos.

## 1. Instalación

```bash
# Instalar pnpm si no lo tienes
npm install -g pnpm

# Instalar dependencias
pnpm install
```

## 2. Configuración

```bash
# Copiar archivo de configuración
cp .env.example .env
```

Edita `.env` y agrega tus credenciales:
```env
NUBEFACT_TOKEN=tu_token_desde_panel_nubefact
NUBEFACT_RUC=20123456789
```

## 3. Tu Primer Comprobante

Crea un archivo `mi-primera-boleta.ts`:

```typescript
import { NubefactClient, TIPO_DOCUMENTO } from './src';
import * as dotenv from 'dotenv';

dotenv.config();

async function emitirPrimeraBoleta() {
  // 1. Crear cliente
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN!,
    ruc: process.env.NUBEFACT_RUC!,
  });

  // 2. Crear items (productos/servicios)
  const items = [
    NubefactClient.crearItem({
      codigo: 'PROD001',
      descripcion: 'Producto de prueba',
      cantidad: 1,
      valorUnitario: 100.0,
    }),
  ];

  // 3. Calcular totales automáticamente
  const totales = NubefactClient.calcularTotalesItems(items);

  // 4. Emitir boleta
  const resultado = await client.emitirBoleta({
    serie: 'B001',
    numero: 1,
    cliente_tipo_de_documento: TIPO_DOCUMENTO.DNI,
    cliente_numero_de_documento: '12345678',
    cliente_denominacion: 'Cliente de Prueba',
    cliente_direccion: 'Av. Test 123',
    fecha_de_emision: '2024-03-22',
    moneda: 'PEN',
    porcentaje_de_igv: 18.0,
    ...totales,
    enviar_automaticamente_a_la_sunat: false, // false para pruebas
    items,
  });

  console.log('¡Éxito!');
  console.log('PDF:', resultado.enlace_del_pdf);
}

emitirPrimeraBoleta();
```

## 4. Compilar y Ejecutar

```bash
# Compilar
pnpm build

# Ejecutar
node dist/mi-primera-boleta.js
```

## 5. Ejemplos Incluidos

El proyecto incluye ejemplos listos para usar:

```bash
# Ver ejemplos en src/ejemplos.ts
# Descomenta el ejemplo que quieras probar
pnpm dev
```

## Tipos de Documentos Soportados

### Para Boletas (pueden usar cualquiera):
- ✅ DNI (8 dígitos)
- ✅ RUC (11 dígitos)
- ✅ Carnet de Extranjería
- ✅ Pasaporte

### Para Facturas (solo):
- ✅ RUC (11 dígitos)

## Casos de Uso Comunes

### Boleta para Persona Natural (DNI)
```typescript
cliente_tipo_de_documento: TIPO_DOCUMENTO.DNI,
cliente_numero_de_documento: '12345678',
```

### Boleta para Empresa (RUC)
```typescript
cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
cliente_numero_de_documento: '20123456789',
```

### Factura (Solo RUC)
```typescript
await client.emitirFactura({
  // ...
  cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
  cliente_numero_de_documento: '20123456789',
  // ...
});
```

## Helpers Útiles

### Crear Items con Descuento
```typescript
const item = NubefactClient.crearItem({
  codigo: 'PROD001',
  descripcion: 'Producto',
  cantidad: 10,
  valorUnitario: 100.0,
  descuento: 50.0, // Descuento en soles
});
```

### Diferentes Tipos de IGV
```typescript
import { TIPO_IGV } from './src/constants';

const itemGravado = NubefactClient.crearItem({
  // ...
  tipoIgv: TIPO_IGV.GRAVADO_OPERACION_ONEROSA, // Default
});

const itemInafecto = NubefactClient.crearItem({
  // ...
  tipoIgv: TIPO_IGV.INAFECTO_OPERACION_ONEROSA,
});

const itemGratuito = NubefactClient.crearItem({
  // ...
  tipoIgv: TIPO_IGV.GRATUITO,
});
```

### Diferentes Unidades de Medida
```typescript
import { UNIDAD_MEDIDA } from './src/constants';

// Servicios por hora
const servicio = NubefactClient.crearItem({
  // ...
  unidadMedida: UNIDAD_MEDIDA.HUR,
});

// Productos por kilo
const producto = NubefactClient.crearItem({
  // ...
  unidadMedida: UNIDAD_MEDIDA.KGM,
});
```

## Manejo de Errores

```typescript
import { 
  ValidationError, 
  AuthenticationError, 
  SunatError 
} from './src/errors';

try {
  await client.emitirBoleta(datos);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Error de validación:', error.message);
    console.error('Detalles:', error.details);
  } else if (error instanceof AuthenticationError) {
    console.error('Token inválido o expirado');
  } else if (error instanceof SunatError) {
    console.error('SUNAT rechazó el comprobante:', error.message);
    console.error('Código:', error.sunatCode);
  }
}
```

## Debug

Para ver más información durante el desarrollo:

```typescript
import { LogLevel } from './src/logger';

// Activar modo debug
NubefactClient.setLogLevel(LogLevel.DEBUG);
```

O en `.env`:
```env
LOG_LEVEL=0  # DEBUG
```

## Siguientes Pasos

1. ✅ Lee el [README.md](README.md) completo
2. ✅ Revisa los ejemplos en `src/ejemplos.ts`
3. ✅ Consulta el [CHANGELOG.md](CHANGELOG.md) para ver nuevas características
4. ✅ Revisa las constantes disponibles en `src/constants.ts`

## Recursos Adicionales

- [Documentación NubeFact](https://nubefact.com/integracion)
- [Panel NubeFact](https://nubefact.com/login)
- [Soporte NubeFact](mailto:soporte@nubefact.com)

## Preguntas Frecuentes

### ¿Puedo emitir boletas con RUC?
Sí, desde la versión 2.0 las boletas aceptan tanto DNI como RUC.

### ¿Cómo obtengo mi token?
Ingresa a tu panel de NubeFact → Configuración → API

### ¿Puedo probar sin consumir documentos reales?
Sí, NubeFact tiene un ambiente de pruebas. Consulta su documentación.

### ¿El sistema valida los documentos?
Sí, valida RUC con dígito verificador y DNI con formato correcto.

### ¿Qué pasa si un documento es inválido?
El sistema lanza un `DocumentValidationError` antes de enviar a NubeFact.

---

¿Problemas? Abre un issue en GitHub o consulta la documentación completa.
