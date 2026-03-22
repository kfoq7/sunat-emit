import axios, { AxiosInstance } from 'axios';
import { z } from 'zod';
import {
  ConfigSchema,
  FacturaSchema,
  BoletaSchema,
  NotaCreditoSchema,
  NotaDebitoSchema,
  NubefactResponseSchema,
  ItemSchema,
  type Config,
  type Factura,
  type Boleta,
  type NotaCredito,
  type NotaDebito,
  type NubefactResponse,
  type Item,
} from './schemas';
import {
  TIPO_COMPROBANTE,
  TIPO_IGV,
  TIPO_DOCUMENTO,
  UNIDAD_MEDIDA,
  PORCENTAJE_IGV,
  ENDPOINTS,
} from './constants';
import {
  validarDocumento,
  validarClienteParaComprobante,
  validarSerie,
  formatearFecha,
  formatearMonto,
  calcularIGV,
  calcularPrecioConIGV,
  calcularTotales,
} from './utils';
import { logger, LogLevel } from './logger';
import { ErrorHandler, ValidationError, DocumentValidationError } from './errors';

/**
 * Cliente mejorado para la API de NubeFact
 * Soporta emision de boletas con RUC y DNI
 */
export class NubefactClient {
  private client: AxiosInstance;
  private config: Config;

  constructor(config: Config) {
    // Validar configuración
    const validatedConfig = ConfigSchema.parse(config);
    
    this.config = {
      ...validatedConfig,
      baseUrl: validatedConfig.baseUrl || 'https://api.nubefact.com/api/v1',
    };

    // Configurar cliente HTTP
    this.client = axios.create({
      baseURL: this.config.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.token}`,
      },
      timeout: 30000,
    });

    // Interceptor para logging
    this.client.interceptors.request.use((config) => {
      logger.debug('Petición HTTP', {
        method: config.method,
        url: config.url,
        data: config.data,
      });
      return config;
    });

    this.client.interceptors.response.use(
      (response) => {
        logger.debug('Respuesta HTTP', {
          status: response.status,
          data: response.data,
        });
        return response;
      },
      (error) => {
        logger.error('Error en petición HTTP', error);
        return Promise.reject(error);
      }
    );

    logger.info('NubefactClient inicializado', {
      ruc: this.config.ruc,
      baseUrl: this.config.baseUrl,
    });
  }

  /**
   * Emitir un comprobante genérico
   */
  private async emitirComprobante(
    documento: Factura | Boleta | NotaCredito | NotaDebito
  ): Promise<NubefactResponse> {
    try {
      logger.info('Emitiendo comprobante', {
        tipo: documento.tipo_de_comprobante,
        serie: documento.serie,
        numero: documento.numero,
      });

      // Validar documento del cliente
      const validacionDoc = validarDocumento(
        documento.cliente_tipo_de_documento,
        documento.cliente_numero_de_documento
      );

      if (!validacionDoc.valido) {
        throw new DocumentValidationError(
          documento.cliente_tipo_de_documento,
          documento.cliente_numero_de_documento,
          validacionDoc.error || 'Documento inválido'
        );
      }

      // Validar que el cliente pueda recibir este tipo de comprobante
      const validacionCliente = validarClienteParaComprobante(
        documento.cliente_tipo_de_documento,
        documento.tipo_de_comprobante
      );

      if (!validacionCliente.valido) {
        throw new ValidationError(validacionCliente.error || 'Cliente inválido para este tipo de comprobante');
      }

      // Validar serie
      const validacionSerie = validarSerie(documento.serie, documento.tipo_de_comprobante);
      if (!validacionSerie.valido) {
        throw new ValidationError(validacionSerie.error || 'Serie inválida');
      }

      // Realizar petición
      const response = await this.client.post<NubefactResponse>(
        ENDPOINTS.EMITIR,
        documento
      );

      // Validar respuesta
      const validatedResponse = NubefactResponseSchema.parse(response.data);

      // Verificar si hay errores
      if (validatedResponse.errors && validatedResponse.errors !== '') {
        logger.error('Error en emisión de comprobante', {
          errors: validatedResponse.errors,
          sunat: validatedResponse.sunat_description,
        });
        throw new Error(validatedResponse.errors);
      }

      logger.info('Comprobante emitido exitosamente', {
        tipo: documento.tipo_de_comprobante,
        serie: documento.serie,
        numero: documento.numero,
        aceptada: validatedResponse.aceptada_por_sunat,
        hash: validatedResponse.codigo_hash,
      });

      return validatedResponse;
    } catch (error) {
      const handledError = ErrorHandler.handle(error);
      logger.error('Error al emitir comprobante', handledError);
      throw handledError;
    }
  }

  /**
   * Emitir una factura electrónica (Solo RUC)
   */
  async emitirFactura(
    factura: Omit<Factura, 'tipo_de_comprobante' | 'operacion'>
  ): Promise<NubefactResponse> {
    const documento: Factura = {
      ...factura,
      tipo_de_comprobante: TIPO_COMPROBANTE.FACTURA,
      operacion: 'generar_comprobante',
    };

    // Validar con schema
    const validated = FacturaSchema.parse(documento);
    return this.emitirComprobante(validated);
  }

  /**
   * Emitir una boleta de venta electrónica (Acepta RUC y DNI)
   */
  async emitirBoleta(
    boleta: Omit<Boleta, 'tipo_de_comprobante' | 'operacion'>
  ): Promise<NubefactResponse> {
    const documento: Boleta = {
      ...boleta,
      tipo_de_comprobante: TIPO_COMPROBANTE.BOLETA,
      operacion: 'generar_comprobante',
    };

    // Validar con schema
    const validated = BoletaSchema.parse(documento);

    logger.info('Emitiendo boleta', {
      tipoDocumento: validated.cliente_tipo_de_documento,
      numeroDocumento: validated.cliente_numero_de_documento,
      cliente: validated.cliente_denominacion,
    });

    return this.emitirComprobante(validated);
  }

  /**
   * Emitir una nota de crédito
   */
  async emitirNotaCredito(
    notaCredito: Omit<NotaCredito, 'tipo_de_comprobante' | 'operacion'>
  ): Promise<NubefactResponse> {
    const documento: NotaCredito = {
      ...notaCredito,
      tipo_de_comprobante: TIPO_COMPROBANTE.NOTA_CREDITO,
      operacion: 'generar_comprobante',
    };

    // Validar con schema
    const validated = NotaCreditoSchema.parse(documento);
    return this.emitirComprobante(validated);
  }

  /**
   * Emitir una nota de débito
   */
  async emitirNotaDebito(
    notaDebito: Omit<NotaDebito, 'tipo_de_comprobante' | 'operacion'>
  ): Promise<NubefactResponse> {
    const documento: NotaDebito = {
      ...notaDebito,
      tipo_de_comprobante: TIPO_COMPROBANTE.NOTA_DEBITO,
      operacion: 'generar_comprobante',
    };

    // Validar con schema
    const validated = NotaDebitoSchema.parse(documento);
    return this.emitirComprobante(validated);
  }

  /**
   * Consultar un comprobante
   */
  async consultarComprobante(
    tipo: string,
    serie: string,
    numero: number
  ): Promise<NubefactResponse> {
    try {
      logger.info('Consultando comprobante', { tipo, serie, numero });

      const response = await this.client.post<NubefactResponse>(
        ENDPOINTS.CONSULTAR,
        {
          operacion: 'consultar_comprobante',
          tipo_de_comprobante: tipo,
          serie,
          numero,
        }
      );

      const validated = NubefactResponseSchema.parse(response.data);
      return validated;
    } catch (error) {
      const handledError = ErrorHandler.handle(error);
      logger.error('Error al consultar comprobante', handledError);
      throw handledError;
    }
  }

  /**
   * Enviar comprobante por email
   */
  async enviarEmail(
    tipo: string,
    serie: string,
    numero: number,
    email: string
  ): Promise<NubefactResponse> {
    try {
      logger.info('Enviando comprobante por email', { tipo, serie, numero, email });

      const response = await this.client.post<NubefactResponse>(
        ENDPOINTS.ENVIAR_EMAIL,
        {
          operacion: 'enviar_email',
          tipo_de_comprobante: tipo,
          serie,
          numero,
          email,
        }
      );

      return response.data;
    } catch (error) {
      const handledError = ErrorHandler.handle(error);
      logger.error('Error al enviar email', handledError);
      throw handledError;
    }
  }

  /**
   * Anular un comprobante
   */
  async anularComprobante(
    tipo: string,
    serie: string,
    numero: number,
    motivo: string
  ): Promise<NubefactResponse> {
    try {
      logger.info('Anulando comprobante', { tipo, serie, numero, motivo });

      const response = await this.client.post<NubefactResponse>(
        ENDPOINTS.ANULAR,
        {
          operacion: 'generar_anulacion',
          tipo_de_comprobante: tipo,
          serie,
          numero,
          motivo,
        }
      );

      return response.data;
    } catch (error) {
      const handledError = ErrorHandler.handle(error);
      logger.error('Error al anular comprobante', handledError);
      throw handledError;
    }
  }

  /**
   * Helper para crear items de forma simplificada con validación
   */
  static crearItem(params: {
    codigo: string;
    descripcion: string;
    cantidad: number;
    valorUnitario: number;
    tipoIgv?: number;
    unidadMedida?: string;
    descuento?: number;
  }): Item {
    const {
      codigo,
      descripcion,
      cantidad,
      valorUnitario,
      tipoIgv = TIPO_IGV.GRAVADO_OPERACION_ONEROSA,
      unidadMedida = UNIDAD_MEDIDA.NIU,
      descuento = 0,
    } = params;

    const subtotal = formatearMonto(cantidad * valorUnitario - descuento);
    const igv = tipoIgv >= 1 && tipoIgv <= 8 ? calcularIGV(subtotal) : 0;
    const precioUnitario = calcularPrecioConIGV(valorUnitario);
    const total = formatearMonto(subtotal + igv);

    const item: Item = {
      unidad_de_medida: unidadMedida,
      codigo,
      descripcion,
      cantidad,
      valor_unitario: formatearMonto(valorUnitario),
      precio_unitario: formatearMonto(precioUnitario),
      subtotal,
      tipo_de_igv: tipoIgv,
      igv,
      total,
    };

    if (descuento > 0) {
      item.descuento = descuento;
    }

    // Validar item con schema
    return ItemSchema.parse(item);
  }

  /**
   * Helper para calcular totales automáticamente
   */
  static calcularTotalesItems(items: Item[]) {
    return calcularTotales(items);
  }

  /**
   * Configurar nivel de log
   */
  static setLogLevel(level: LogLevel): void {
    logger.setLevel(level);
  }
}

export default NubefactClient;
