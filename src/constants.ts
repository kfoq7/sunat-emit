/**
 * Constantes para el sistema de facturación electrónica
 */

export const TIPO_DOCUMENTO = {
  // Personas naturales
  DNI: '1',
  CARNET_EXTRANJERIA: '4',
  PASAPORTE: '7',
  // Personas jurídicas
  RUC: '6',
  // Otros
  CEDULA_DIPLOMATICA: 'A',
  DOC_TRIB_NO_DOM_SIN_RUC: '0',
} as const;

export const TIPO_COMPROBANTE = {
  FACTURA: '01',
  BOLETA: '03',
  NOTA_CREDITO: '07',
  NOTA_DEBITO: '08',
  GUIA_REMISION: '09',
} as const;

export const TIPO_IGV = {
  GRAVADO_OPERACION_ONEROSA: 1,
  GRAVADO_RETIRO_PREMIO: 2,
  GRAVADO_RETIRO_DONACION: 3,
  GRAVADO_RETIRO: 4,
  GRAVADO_RETIRO_PUBLICIDAD: 5,
  GRAVADO_BONIFICACIONES: 6,
  GRAVADO_RETIRO_TRABAJADORES: 7,
  GRAVADO_IVAP: 8,
  INAFECTO_OPERACION_ONEROSA: 9,
  INAFECTO_RETIRO_BONIFICACION: 10,
  INAFECTO_RETIRO: 11,
  INAFECTO_RETIRO_MUESTRAS_MEDICAS: 12,
  INAFECTO_RETIRO_CONVENIO_COLECTIVO: 13,
  INAFECTO_RETIRO_PREMIO: 14,
  INAFECTO_RETIRO_PUBLICIDAD: 15,
  EXONERADO_OPERACION_ONEROSA: 16,
  EXONERADO_TRANSFERENCIA_GRATUITA: 17,
  EXPORTACION: 20,
  GRATUITO: 21,
} as const;

export const MONEDA = {
  PEN: 'PEN', // Soles
  USD: 'USD', // Dólares
  EUR: 'EUR', // Euros
} as const;

export const UNIDAD_MEDIDA = {
  NIU: 'NIU', // Unidad
  ZZ: 'ZZ',   // Unidad (servicios)
  KGM: 'KGM', // Kilogramo
  LTR: 'LTR', // Litro
  MTR: 'MTR', // Metro
  MTK: 'MTK', // Metro cuadrado
  MTQ: 'MTQ', // Metro cúbico
  DAY: 'DAY', // Día
  HUR: 'HUR', // Hora
  MON: 'MON', // Mes
  ANN: 'ANN', // Año
  BX: 'BX',   // Caja
  PK: 'PK',   // Paquete
  SET: 'SET', // Juego
} as const;

export const TIPO_NOTA_CREDITO = {
  ANULACION_OPERACION: '01',
  ANULACION_ERROR_RUC: '02',
  CORRECCION_ERROR_DESCRIPCION: '03',
  DESCUENTO_GLOBAL: '04',
  DESCUENTO_ITEM: '05',
  DEVOLUCION_TOTAL: '06',
  DEVOLUCION_PARCIAL: '07',
  BONIFICACION: '08',
  DISMINUCION_VALOR: '09',
  OTROS_CONCEPTOS: '10',
  AJUSTES_AFECTAN_IGVIVAP: '11',
  AJUSTES_EXPORTACION: '12',
} as const;

export const TIPO_NOTA_DEBITO = {
  INTERES_MORA: '01',
  AUMENTO_VALOR: '02',
  PENALIDADES: '03',
  OTROS_CONCEPTOS: '10',
} as const;

export const ESTADO_COMPROBANTE = {
  ACEPTADO: 'ACEPTADO',
  RECHAZADO: 'RECHAZADO',
  PENDIENTE: 'PENDIENTE',
  ERROR: 'ERROR',
} as const;

export const PORCENTAJE_IGV = 18.0;

export const ENDPOINTS = {
  EMITIR: '/comprobante',
  CONSULTAR: '/consultar',
  ENVIAR_EMAIL: '/enviar',
  ANULAR: '/anular',
} as const;

// Límites y validaciones
export const LIMITES = {
  DNI_LENGTH: 8,
  RUC_LENGTH: 11,
  MIN_MONTO: 0,
  MAX_ITEMS: 500,
  MAX_DESCRIPCION_LENGTH: 250,
  MAX_OBSERVACIONES_LENGTH: 250,
} as const;

// Mensajes de error
export const MENSAJES_ERROR = {
  TOKEN_REQUERIDO: 'El token de NubeFact es requerido',
  RUC_REQUERIDO: 'El RUC de la empresa es requerido',
  RUC_INVALIDO: 'El RUC debe tener 11 dígitos',
  DNI_INVALIDO: 'El DNI debe tener 8 dígitos',
  TIPO_DOCUMENTO_INVALIDO: 'Tipo de documento inválido',
  CLIENTE_REQUERIDO: 'Los datos del cliente son requeridos',
  ITEMS_REQUERIDOS: 'Debe incluir al menos un item',
  SERIE_REQUERIDA: 'La serie del comprobante es requerida',
  NUMERO_REQUERIDO: 'El número del comprobante es requerido',
  MONTO_INVALIDO: 'El monto debe ser mayor a 0',
  DOCUMENTO_MODIFICAR_REQUERIDO: 'Debe especificar el documento que modifica',
} as const;

export type TipoDocumento = typeof TIPO_DOCUMENTO[keyof typeof TIPO_DOCUMENTO];
export type TipoComprobante = typeof TIPO_COMPROBANTE[keyof typeof TIPO_COMPROBANTE];
export type TipoIgv = typeof TIPO_IGV[keyof typeof TIPO_IGV];
export type Moneda = typeof MONEDA[keyof typeof MONEDA];
export type UnidadMedida = typeof UNIDAD_MEDIDA[keyof typeof UNIDAD_MEDIDA];
