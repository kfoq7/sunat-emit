import { TIPO_DOCUMENTO, LIMITES, MENSAJES_ERROR } from './constants';

/**
 * Utilidades para el sistema de facturación
 */

/**
 * Valida un número de RUC peruano
 */
export function validarRUC(ruc: string): boolean {
  if (!ruc || ruc.length !== LIMITES.RUC_LENGTH) {
    return false;
  }

  if (!/^\d+$/.test(ruc)) {
    return false;
  }

  // Validar dígito verificador
  const factores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let suma = 0;

  for (let i = 0; i < 10; i++) {
    suma += parseInt(ruc.charAt(i)) * factores[i];
  }

  const resto = suma % 11;
  const digitoVerificador = resto === 0 ? 0 : 11 - resto;

  return digitoVerificador === parseInt(ruc.charAt(10));
}

/**
 * Valida un número de DNI peruano
 */
export function validarDNI(dni: string): boolean {
  if (!dni || dni.length !== LIMITES.DNI_LENGTH) {
    return false;
  }

  return /^\d+$/.test(dni);
}

/**
 * Valida un documento según su tipo
 */
export function validarDocumento(tipo: string, numero: string): {
  valido: boolean;
  error?: string;
} {
  if (!numero || numero.trim() === '') {
    return { valido: false, error: 'El número de documento es requerido' };
  }

  switch (tipo) {
    case TIPO_DOCUMENTO.RUC:
      if (!validarRUC(numero)) {
        return { valido: false, error: MENSAJES_ERROR.RUC_INVALIDO };
      }
      break;
    case TIPO_DOCUMENTO.DNI:
      if (!validarDNI(numero)) {
        return { valido: false, error: MENSAJES_ERROR.DNI_INVALIDO };
      }
      break;
    case TIPO_DOCUMENTO.CARNET_EXTRANJERIA:
    case TIPO_DOCUMENTO.PASAPORTE:
      if (numero.length < 5 || numero.length > 12) {
        return { valido: false, error: 'Documento inválido' };
      }
      break;
    default:
      return { valido: false, error: MENSAJES_ERROR.TIPO_DOCUMENTO_INVALIDO };
  }

  return { valido: true };
}

/**
 * Formatea una fecha para el formato requerido por NubeFact (YYYY-MM-DD)
 */
export function formatearFecha(fecha: Date | string): string {
  if (typeof fecha === 'string') {
    // Si ya está en formato ISO, extraer solo la fecha
    return fecha.split('T')[0];
  }

  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Formatea un monto a 2 decimales
 */
export function formatearMonto(monto: number): number {
  return Math.round(monto * 100) / 100;
}

/**
 * Calcula el IGV (18%)
 */
export function calcularIGV(subtotal: number): number {
  return formatearMonto(subtotal * 0.18);
}

/**
 * Calcula el precio con IGV incluido
 */
export function calcularPrecioConIGV(valorBase: number): number {
  return formatearMonto(valorBase * 1.18);
}

/**
 * Calcula el valor sin IGV desde un precio con IGV
 */
export function calcularValorSinIGV(precioConIGV: number): number {
  return formatearMonto(precioConIGV / 1.18);
}

/**
 * Genera un correlativo de comprobante
 */
export function generarCorrelativo(numero: number, longitud: number = 8): string {
  return String(numero).padStart(longitud, '0');
}

/**
 * Valida formato de serie
 */
export function validarSerie(serie: string, tipoComprobante: string): {
  valido: boolean;
  error?: string;
} {
  if (!serie || serie.length !== 4) {
    return { valido: false, error: 'La serie debe tener 4 caracteres' };
  }

  const prefijo = serie.charAt(0);
  
  // Validar prefijo según tipo de comprobante
  switch (tipoComprobante) {
    case '01': // Factura
      if (prefijo !== 'F') {
        return { valido: false, error: 'La serie de factura debe iniciar con F' };
      }
      break;
    case '03': // Boleta
      if (prefijo !== 'B') {
        return { valido: false, error: 'La serie de boleta debe iniciar con B' };
      }
      break;
    case '07': // Nota de Crédito
      if (!['B', 'F'].includes(prefijo)) {
        return { valido: false, error: 'La serie de nota de crédito debe iniciar con B o F' };
      }
      break;
  }

  return { valido: true };
}

/**
 * Valida un email
 */
export function validarEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Sanitiza texto para evitar caracteres especiales problemáticos
 */
export function sanitizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remover acentos
    .replace(/[^\w\s.-]/gi, '') // Solo alfanuméricos, espacios, puntos y guiones
    .trim();
}

/**
 * Formatea RUC/DNI con guiones para visualización
 */
export function formatearDocumento(tipo: string, numero: string): string {
  if (tipo === TIPO_DOCUMENTO.RUC && numero.length === 11) {
    return `${numero.slice(0, 2)}-${numero.slice(2)}`;
  }
  return numero;
}

/**
 * Genera un código único para el comprobante
 */
export function generarCodigoUnico(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${timestamp}-${random}`;
}

/**
 * Calcula totales de items
 */
export function calcularTotales(items: Array<{
  subtotal: number;
  igv: number;
  total: number;
  tipo_de_igv: number;
}>) {
  let totalGravada = 0;
  let totalExonerada = 0;
  let totalInafecta = 0;
  let totalIgv = 0;
  let totalGratuita = 0;
  let total = 0;

  for (const item of items) {
    total += item.total;
    totalIgv += item.igv;

    // Clasificar según tipo de IGV
    if (item.tipo_de_igv >= 1 && item.tipo_de_igv <= 8) {
      totalGravada += item.subtotal;
    } else if (item.tipo_de_igv >= 9 && item.tipo_de_igv <= 15) {
      totalInafecta += item.subtotal;
    } else if (item.tipo_de_igv >= 16 && item.tipo_de_igv <= 17) {
      totalExonerada += item.subtotal;
    } else if (item.tipo_de_igv === 21) {
      totalGratuita += item.total;
    }
  }

  return {
    total_gravada: formatearMonto(totalGravada),
    total_exonerada: formatearMonto(totalExonerada),
    total_inafecta: formatearMonto(totalInafecta),
    total_igv: formatearMonto(totalIgv),
    total_gratuita: formatearMonto(totalGratuita),
    total: formatearMonto(total),
  };
}

/**
 * Valida que el cliente pueda recibir un tipo de comprobante
 */
export function validarClienteParaComprobante(
  tipoDocumento: string,
  tipoComprobante: string
): { valido: boolean; error?: string } {
  // Las facturas solo pueden emitirse a RUC
  if (tipoComprobante === '01' && tipoDocumento !== TIPO_DOCUMENTO.RUC) {
    return {
      valido: false,
      error: 'Las facturas solo pueden emitirse a clientes con RUC',
    };
  }

  // Las boletas pueden emitirse a cualquier tipo de documento
  if (tipoComprobante === '03') {
    const tiposValidos = [TIPO_DOCUMENTO.DNI, TIPO_DOCUMENTO.RUC, TIPO_DOCUMENTO.CARNET_EXTRANJERIA, TIPO_DOCUMENTO.PASAPORTE];
    if (!tiposValidos.includes(tipoDocumento as any)) {
      return {
        valido: false,
        error: 'Tipo de documento no válido para boletas',
      };
    }
  }

  return { valido: true };
}

/**
 * Convierte un número a palabras (para montos en letras)
 */
export function numeroALetras(numero: number): string {
  const unidades = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
  const decenas = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const especiales = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
  const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

  let parteEntera = Math.floor(numero);
  const parteDecimal = Math.round((numero - parteEntera) * 100);

  let letras = '';

  if (parteEntera === 0) {
    letras = 'CERO';
  } else {
    // Implementación simplificada para números hasta 999,999
    if (parteEntera >= 1000) {
      const miles = Math.floor(parteEntera / 1000);
      if (miles === 1) {
        letras += 'MIL ';
      } else {
        letras += numeroALetras(miles) + ' MIL ';
      }
      parteEntera %= 1000;
    }

    if (parteEntera >= 100) {
      const cientos = Math.floor(parteEntera / 100);
      if (parteEntera === 100) {
        letras += 'CIEN ';
      } else {
        letras += centenas[cientos] + ' ';
      }
      parteEntera %= 100;
    }

    if (parteEntera >= 10 && parteEntera < 20) {
      letras += especiales[parteEntera - 10];
      parteEntera = 0;
    } else if (parteEntera >= 20) {
      const decena = Math.floor(parteEntera / 10);
      letras += decenas[decena];
      parteEntera %= 10;
      if (parteEntera > 0) {
        letras += ' Y ';
      }
    }

    if (parteEntera > 0 && parteEntera < 10) {
      letras += unidades[parteEntera];
    }
  }

  return `${letras.trim()} CON ${String(parteDecimal).padStart(2, '0')}/100`;
}
