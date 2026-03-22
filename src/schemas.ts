import { z } from 'zod';
import { TIPO_DOCUMENTO, TIPO_COMPROBANTE, TIPO_IGV, MONEDA, UNIDAD_MEDIDA, LIMITES } from './constants';

/**
 * Schemas de validación con Zod
 */

// Schema para items
export const ItemSchema = z.object({
  unidad_de_medida: z.string().min(1, 'Unidad de medida requerida'),
  codigo: z.string().min(1, 'Código requerido').max(30),
  descripcion: z.string().min(1, 'Descripción requerida').max(LIMITES.MAX_DESCRIPCION_LENGTH),
  cantidad: z.number().positive('La cantidad debe ser mayor a 0'),
  valor_unitario: z.number().min(0, 'El valor unitario debe ser mayor o igual a 0'),
  precio_unitario: z.number().min(0),
  descuento: z.number().min(0).optional(),
  subtotal: z.number().min(0),
  tipo_de_igv: z.number().int().min(1).max(21),
  igv: z.number().min(0),
  total: z.number().min(0),
  anticipo_regularizacion: z.boolean().optional(),
  anticipo_documento_serie: z.string().optional(),
  anticipo_documento_numero: z.string().optional(),
});

// Schema para configuración
export const ConfigSchema = z.object({
  token: z.string().min(1, 'Token es requerido'),
  ruc: z.string().length(LIMITES.RUC_LENGTH, 'RUC debe tener 11 dígitos').regex(/^\d+$/, 'RUC debe contener solo números'),
  baseUrl: z.string().url().optional(),
});

// Schema para cliente
export const ClienteSchema = z.object({
  tipo_de_documento: z.string().min(1, 'Tipo de documento requerido'),
  numero_de_documento: z.string().min(1, 'Número de documento requerido'),
  denominacion: z.string().min(1, 'Denominación requerida').max(200),
  direccion: z.string().min(1, 'Dirección requerida').max(200),
  email: z.string().email('Email inválido').optional(),
  telefono: z.string().max(20).optional(),
  provincia: z.string().max(50).optional(),
  departamento: z.string().max(50).optional(),
  distrito: z.string().max(50).optional(),
  ubigeo: z.string().length(6).optional(),
});

// Schema base para comprobantes
const ComprobanteBaseSchema = z.object({
  operacion: z.string().default('generar_comprobante'),
  tipo_de_comprobante: z.string(),
  serie: z.string().length(4, 'La serie debe tener 4 caracteres'),
  numero: z.number().int().positive('El número debe ser mayor a 0'),
  sunat_transaction: z.number().optional(),
  cliente_tipo_de_documento: z.string(),
  cliente_numero_de_documento: z.string(),
  cliente_denominacion: z.string().min(1).max(200),
  cliente_direccion: z.string().min(1).max(200),
  cliente_email: z.string().email().optional(),
  cliente_email_1: z.string().email().optional(),
  cliente_email_2: z.string().email().optional(),
  fecha_de_emision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
  fecha_de_vencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  moneda: z.string().default('PEN'),
  tipo_de_cambio: z.number().positive().optional(),
  porcentaje_de_igv: z.number().default(18.0),
  descuento_global: z.number().min(0).optional(),
  total_descuento: z.number().min(0).optional(),
  total_anticipo: z.number().min(0).optional(),
  total_gravada: z.number().min(0),
  total_inafecta: z.number().min(0).optional(),
  total_exonerada: z.number().min(0).optional(),
  total_igv: z.number().min(0),
  total_gratuita: z.number().min(0).optional(),
  total_otros_cargos: z.number().min(0).optional(),
  total: z.number().positive('El total debe ser mayor a 0'),
  percepcion_tipo: z.string().optional(),
  percepcion_base_imponible: z.number().optional(),
  total_percepcion: z.number().optional(),
  total_incluido_percepcion: z.number().optional(),
  detraccion: z.boolean().optional(),
  observaciones: z.string().max(LIMITES.MAX_OBSERVACIONES_LENGTH).optional(),
  documento_que_se_modifica_tipo: z.string().optional(),
  documento_que_se_modifica_serie: z.string().optional(),
  documento_que_se_modifica_numero: z.string().optional(),
  tipo_de_nota_de_credito: z.string().optional(),
  tipo_de_nota_de_debito: z.string().optional(),
  enviar_automaticamente_a_la_sunat: z.boolean().default(true),
  enviar_automaticamente_al_cliente: z.boolean().default(false),
  codigo_unico: z.string().optional(),
  condiciones_de_pago: z.string().optional(),
  medio_de_pago: z.string().optional(),
  placa_vehiculo: z.string().max(10).optional(),
  orden_compra_servicio: z.string().max(20).optional(),
  tabla_personalizada_codigo: z.string().optional(),
  formato_de_pdf: z.string().optional(),
  items: z.array(ItemSchema).min(1, 'Debe incluir al menos un item').max(LIMITES.MAX_ITEMS),
});

// Schema para Factura
export const FacturaSchema = ComprobanteBaseSchema.extend({
  tipo_de_comprobante: z.literal(TIPO_COMPROBANTE.FACTURA),
  cliente_tipo_de_documento: z.literal(TIPO_DOCUMENTO.RUC),
  cliente_numero_de_documento: z.string().length(LIMITES.RUC_LENGTH),
});

// Schema para Boleta - ACEPTA RUC Y DNI
export const BoletaSchema = ComprobanteBaseSchema.extend({
  tipo_de_comprobante: z.literal(TIPO_COMPROBANTE.BOLETA),
  cliente_tipo_de_documento: z.enum([
    TIPO_DOCUMENTO.DNI,
    TIPO_DOCUMENTO.RUC,
    TIPO_DOCUMENTO.CARNET_EXTRANJERIA,
    TIPO_DOCUMENTO.PASAPORTE,
  ]),
  cliente_numero_de_documento: z.string().min(8).max(11),
});

// Schema para Nota de Crédito
export const NotaCreditoSchema = ComprobanteBaseSchema.extend({
  tipo_de_comprobante: z.literal(TIPO_COMPROBANTE.NOTA_CREDITO),
  documento_que_se_modifica_tipo: z.string().min(1),
  documento_que_se_modifica_serie: z.string().min(1),
  documento_que_se_modifica_numero: z.string().min(1),
  tipo_de_nota_de_credito: z.string().min(1),
});

// Schema para Nota de Débito
export const NotaDebitoSchema = ComprobanteBaseSchema.extend({
  tipo_de_comprobante: z.literal(TIPO_COMPROBANTE.NOTA_DEBITO),
  documento_que_se_modifica_tipo: z.string().min(1),
  documento_que_se_modifica_serie: z.string().min(1),
  documento_que_se_modifica_numero: z.string().min(1),
  tipo_de_nota_de_debito: z.string().min(1),
});

// Schema para respuesta de NubeFact
export const NubefactResponseSchema = z.object({
  errors: z.string(),
  enlace: z.string().optional(),
  aceptada_por_sunat: z.boolean(),
  sunat_description: z.string().optional(),
  sunat_note: z.string().optional(),
  sunat_responsecode: z.string().optional(),
  sunat_soap_error: z.string().optional(),
  pdf_zip_base64: z.string().optional(),
  xml_zip_base64: z.string().optional(),
  cdr_zip_base64: z.string().optional(),
  enlace_del_pdf: z.string().optional(),
  enlace_del_xml: z.string().optional(),
  enlace_del_cdr: z.string().optional(),
  cadena_para_codigo_qr: z.string().optional(),
  codigo_hash: z.string().optional(),
  codigo_de_barras: z.string().optional(),
});

// Tipos inferidos
export type Item = z.infer<typeof ItemSchema>;
export type Config = z.infer<typeof ConfigSchema>;
export type Cliente = z.infer<typeof ClienteSchema>;
export type Factura = z.infer<typeof FacturaSchema>;
export type Boleta = z.infer<typeof BoletaSchema>;
export type NotaCredito = z.infer<typeof NotaCreditoSchema>;
export type NotaDebito = z.infer<typeof NotaDebitoSchema>;
export type NubefactResponse = z.infer<typeof NubefactResponseSchema>;
