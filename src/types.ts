/**
 * Tipos para la API de NubeFact
 */

export interface NubefactConfig {
  token: string;
  ruc: string;
  baseUrl?: string;
}

export interface ItemDetalle {
  unidad_de_medida: string;
  codigo: string;
  descripcion: string;
  cantidad: number;
  valor_unitario: number;
  precio_unitario: number;
  descuento?: number;
  subtotal: number;
  tipo_de_igv: number;
  igv: number;
  total: number;
  anticipo_regularizacion?: boolean;
  anticipo_documento_serie?: string;
  anticipo_documento_numero?: string;
}

export interface Cliente {
  tipo_de_documento: string;
  numero_de_documento: string;
  denominacion: string;
  direccion: string;
  email?: string;
  telefono?: string;
  provincia?: string;
  departamento?: string;
  distrito?: string;
  ubigeo?: string;
}

export interface DocumentoElectronico {
  operacion: string;
  tipo_de_comprobante: string;
  serie: string;
  numero: number;
  sunat_transaction?: number;
  cliente_tipo_de_documento: string;
  cliente_numero_de_documento: string;
  cliente_denominacion: string;
  cliente_direccion: string;
  cliente_email?: string;
  cliente_email_1?: string;
  cliente_email_2?: string;
  fecha_de_emision: string;
  fecha_de_vencimiento?: string;
  moneda: string;
  tipo_de_cambio?: number;
  porcentaje_de_igv: number;
  descuento_global?: number;
  total_descuento?: number;
  total_anticipo?: number;
  total_gravada: number;
  total_inafecta?: number;
  total_exonerada?: number;
  total_igv: number;
  total_gratuita?: number;
  total_otros_cargos?: number;
  total: number;
  percepcion_tipo?: string;
  percepcion_base_imponible?: number;
  total_percepcion?: number;
  total_incluido_percepcion?: number;
  detraccion?: boolean;
  observaciones?: string;
  documento_que_se_modifica_tipo?: string;
  documento_que_se_modifica_serie?: string;
  documento_que_se_modifica_numero?: string;
  tipo_de_nota_de_credito?: string;
  tipo_de_nota_de_debito?: string;
  enviar_automaticamente_a_la_sunat?: boolean;
  enviar_automaticamente_al_cliente?: boolean;
  codigo_unico?: string;
  condiciones_de_pago?: string;
  medio_de_pago?: string;
  placa_vehiculo?: string;
  orden_compra_servicio?: string;
  tabla_personalizada_codigo?: string;
  formato_de_pdf?: string;
  items: ItemDetalle[];
}

export interface Boleta extends Omit<DocumentoElectronico, 'tipo_de_comprobante'> {
  tipo_de_comprobante: '03';
}

export interface Factura extends Omit<DocumentoElectronico, 'tipo_de_comprobante'> {
  tipo_de_comprobante: '01';
}

export interface NotaCredito extends Omit<DocumentoElectronico, 'tipo_de_comprobante'> {
  tipo_de_comprobante: '07';
  documento_que_se_modifica_tipo: string;
  documento_que_se_modifica_serie: string;
  documento_que_se_modifica_numero: string;
  tipo_de_nota_de_credito: string;
}

export interface NotaDebito extends Omit<DocumentoElectronico, 'tipo_de_comprobante'> {
  tipo_de_comprobante: '08';
  documento_que_se_modifica_tipo: string;
  documento_que_se_modifica_serie: string;
  documento_que_se_modifica_numero: string;
  tipo_de_nota_de_debito: string;
}

export interface NubefactResponse {
  errors: string;
  enlace: string;
  aceptada_por_sunat: boolean;
  sunat_description: string;
  sunat_note: string;
  sunat_responsecode: string;
  sunat_soap_error: string;
  pdf_zip_base64: string;
  xml_zip_base64: string;
  cdr_zip_base64: string;
  enlace_del_pdf: string;
  enlace_del_xml: string;
  enlace_del_cdr: string;
  cadena_para_codigo_qr: string;
  codigo_hash: string;
  codigo_de_barras: string;
}

export interface NubefactError {
  errors: string;
  type?: string;
  message?: string;
}
