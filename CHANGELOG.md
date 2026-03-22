# Changelog

Todos los cambios notables del proyecto serán documentados en este archivo.

## [2.0.0] - 2024-03-22

### Agregado
- ✨ **Soporte para boletas con RUC y DNI** - Las boletas ahora aceptan clientes con RUC además de DNI
- 🚀 Migración completa a **pnpm** como gestor de paquetes
- 🔒 Sistema de validación con **Zod** para todos los datos
- ✅ Validación completa de RUC con dígito verificador
- ✅ Validación de DNI según normativa peruana
- 📝 Sistema de logs configurable con niveles (DEBUG, INFO, WARN, ERROR)
- 🌈 Logs con colores para mejor debugging
- 🛡️ Clases de error personalizadas (ValidationError, AuthenticationError, SunatError, etc.)
- 🔧 Utilidades completas:
  - `validarRUC()`, `validarDNI()`, `validarDocumento()`
  - `calcularIGV()`, `calcularPrecioConIGV()`
  - `calcularTotales()` - Cálculo automático de totales por tipo de IGV
  - `formatearFecha()`, `formatearMonto()`
  - `numeroALetras()` - Conversión de números a letras
  - `validarSerie()`, `validarEmail()`
  - `sanitizarTexto()` - Limpieza de caracteres especiales
- 📊 Helpers mejorados para crear items con validación automática
- 🎯 Constantes centralizadas en `constants.ts`
- 📚 6 ejemplos completos de uso
- 📖 Documentación completa y mejorada

### Cambiado
- ♻️ Reescritura completa del cliente NubeFact
- 🔄 Sistema de validación manual → Schemas con Zod
- 📦 npm → pnpm para gestión de paquetes
- 🏗️ Arquitectura modular mejorada
- 📝 Schemas separados de types para mejor organización
- 🔧 API más intuitiva y fácil de usar

### Mejorado
- ⚡ Performance en validaciones
- 🛡️ Manejo de errores más robusto
- 📊 Logging más informativo
- 🎨 Experiencia de desarrollo mejorada
- 🧪 Validación de tipos más estricta con TypeScript

### Deprecado
- ⚠️ `types.ts` - Ahora se usan los tipos inferidos de schemas
- ⚠️ Validación manual de documentos - Usar schemas de Zod

### Seguridad
- 🔒 Validación estricta de todos los inputs
- 🛡️ Protección contra inyección de datos
- ✅ Sanitización de textos

## [1.0.0] - 2024-03-20

### Agregado
- ✨ Implementación inicial del cliente NubeFact
- 📝 Soporte para emitir facturas
- 📝 Soporte para emitir boletas (solo DNI)
- 📝 Soporte para notas de crédito y débito
- 🔍 Consulta de comprobantes
- 📧 Envío por email
- ❌ Anulación de comprobantes
- 📚 Ejemplos básicos
- 📖 README con instrucciones

### Limitaciones
- ⚠️ Boletas solo aceptaban DNI
- ⚠️ Validación manual de datos
- ⚠️ Gestión con npm
- ⚠️ Manejo de errores básico

---

## Formato del Changelog

- **Agregado**: Nuevas características
- **Cambiado**: Cambios en funcionalidad existente
- **Deprecado**: Características que serán removidas
- **Removido**: Características removidas
- **Corregido**: Corrección de bugs
- **Seguridad**: Cambios de seguridad
