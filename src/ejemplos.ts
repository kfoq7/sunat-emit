import * as dotenv from 'dotenv';
import { NubefactClient } from './nubefact-client';
import { TIPO_DOCUMENTO, TIPO_NOTA_CREDITO, UNIDAD_MEDIDA } from './constants';
import { formatearFecha } from './utils';
import { LogLevel } from './logger';

// Cargar variables de entorno
dotenv.config();

// Configurar nivel de log (DEBUG para ver detalles)
NubefactClient.setLogLevel(LogLevel.INFO);

/**
 * EJEMPLO 1: Emitir Boleta con DNI
 */
async function ejemploBoletaConDNI() {
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  try {
    console.log('\n=== EJEMPLO 1: EMITIR BOLETA CON DNI ===\n');

    // Crear items
    const items = [
      NubefactClient.crearItem({
        codigo: 'PROD001',
        descripcion: 'Laptop HP Pavilion 15"',
        cantidad: 1,
        valorUnitario: 2500.0,
      }),
      NubefactClient.crearItem({
        codigo: 'PROD002',
        descripcion: 'Mouse Inalámbrico Logitech',
        cantidad: 2,
        valorUnitario: 50.0,
      }),
    ];

    // Calcular totales automáticamente
    const totales = NubefactClient.calcularTotalesItems(items);

    // Emitir boleta
    const resultado = await client.emitirBoleta({
      serie: 'B001',
      numero: 1,
      cliente_tipo_de_documento: TIPO_DOCUMENTO.DNI,
      cliente_numero_de_documento: '12345678',
      cliente_denominacion: 'Juan Pérez García',
      cliente_direccion: 'Av. Los Pinos 123, Miraflores, Lima',
      cliente_email: 'juan.perez@email.com',
      fecha_de_emision: formatearFecha(new Date()),
      moneda: 'PEN',
      porcentaje_de_igv: 18.0,
      ...totales,
      enviar_automaticamente_a_la_sunat: true,
      enviar_automaticamente_al_cliente: true,
      items,
    });

    console.log('✓ Boleta emitida exitosamente!');
    console.log('  - Aceptada por SUNAT:', resultado.aceptada_por_sunat);
    console.log('  - Cliente: DNI', '12345678');
    console.log('  - Total:', totales.total, 'PEN');
    console.log('  - Enlace PDF:', resultado.enlace_del_pdf);
    console.log('  - Código Hash:', resultado.codigo_hash);
  } catch (error: any) {
    console.error('✗ Error:', error.message);
    if (error.details) {
      console.error('  Detalles:', error.details);
    }
  }
}

/**
 * EJEMPLO 2: Emitir Boleta con RUC
 */
async function ejemploBoletaConRUC() {
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  try {
    console.log('\n=== EJEMPLO 2: EMITIR BOLETA CON RUC ===\n');

    const items = [
      NubefactClient.crearItem({
        codigo: 'SERV001',
        descripcion: 'Servicio de Mantenimiento Mensual',
        cantidad: 1,
        valorUnitario: 800.0,
        unidadMedida: UNIDAD_MEDIDA.ZZ,
      }),
    ];

    const totales = NubefactClient.calcularTotalesItems(items);

    const resultado = await client.emitirBoleta({
      serie: 'B001',
      numero: 2,
      cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
      cliente_numero_de_documento: '20123456789',
      cliente_denominacion: 'MINIMARKET LOS ANGELES SAC',
      cliente_direccion: 'Jr. Las Flores 456, San Isidro, Lima',
      cliente_email: 'ventas@minimarket.com',
      fecha_de_emision: formatearFecha(new Date()),
      moneda: 'PEN',
      porcentaje_de_igv: 18.0,
      ...totales,
      enviar_automaticamente_a_la_sunat: true,
      enviar_automaticamente_al_cliente: true,
      items,
    });

    console.log('✓ Boleta emitida exitosamente!');
    console.log('  - Aceptada por SUNAT:', resultado.aceptada_por_sunat);
    console.log('  - Cliente: RUC', '20123456789');
    console.log('  - Total:', totales.total, 'PEN');
    console.log('  - Enlace PDF:', resultado.enlace_del_pdf);
  } catch (error: any) {
    console.error('✗ Error:', error.message);
  }
}

/**
 * EJEMPLO 3: Emitir Factura (Solo RUC)
 */
async function ejemploFactura() {
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  try {
    console.log('\n=== EJEMPLO 3: EMITIR FACTURA (SOLO RUC) ===\n');

    const items = [
      NubefactClient.crearItem({
        codigo: 'SERV001',
        descripcion: 'Consultoría Empresarial',
        cantidad: 10,
        valorUnitario: 500.0,
        unidadMedida: UNIDAD_MEDIDA.HUR,
      }),
      NubefactClient.crearItem({
        codigo: 'SERV002',
        descripcion: 'Desarrollo de Software a Medida',
        cantidad: 40,
        valorUnitario: 150.0,
        unidadMedida: UNIDAD_MEDIDA.HUR,
      }),
    ];

    const totales = NubefactClient.calcularTotalesItems(items);

    const fechaEmision = new Date();
    const fechaVencimiento = new Date();
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);

    const resultado = await client.emitirFactura({
      serie: 'F001',
      numero: 1,
      cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
      cliente_numero_de_documento: '20987654321',
      cliente_denominacion: 'CORPORACION TECH SOLUTIONS SAC',
      cliente_direccion: 'Av. Javier Prado 2050, San Isidro, Lima',
      cliente_email: 'facturacion@techsolutions.com',
      fecha_de_emision: formatearFecha(fechaEmision),
      fecha_de_vencimiento: formatearFecha(fechaVencimiento),
      moneda: 'PEN',
      porcentaje_de_igv: 18.0,
      ...totales,
      condiciones_de_pago: 'Crédito 30 días',
      enviar_automaticamente_a_la_sunat: true,
      enviar_automaticamente_al_cliente: true,
      items,
    });

    console.log('✓ Factura emitida exitosamente!');
    console.log('  - Aceptada por SUNAT:', resultado.aceptada_por_sunat);
    console.log('  - Cliente: RUC', '20987654321');
    console.log('  - Total:', totales.total, 'PEN');
    console.log('  - Vencimiento:', formatearFecha(fechaVencimiento));
    console.log('  - Enlace PDF:', resultado.enlace_del_pdf);
    console.log('  - Enlace XML:', resultado.enlace_del_xml);
  } catch (error: any) {
    console.error('✗ Error:', error.message);
  }
}

/**
 * EJEMPLO 4: Emitir Nota de Crédito
 */
async function ejemploNotaCredito() {
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  try {
    console.log('\n=== EJEMPLO 4: EMITIR NOTA DE CRÉDITO ===\n');

    // Items de la devolución
    const items = [
      NubefactClient.crearItem({
        codigo: 'PROD001',
        descripcion: 'Laptop HP Pavilion 15" (DEVOLUCIÓN)',
        cantidad: 1,
        valorUnitario: 2500.0,
      }),
    ];

    const totales = NubefactClient.calcularTotalesItems(items);

    const resultado = await client.emitirNotaCredito({
      serie: 'BC01',
      numero: 1,
      cliente_tipo_de_documento: TIPO_DOCUMENTO.RUC,
      cliente_numero_de_documento: '20123456789',
      cliente_denominacion: 'MINIMARKET LOS ANGELES SAC',
      cliente_direccion: 'Jr. Las Flores 456, San Isidro, Lima',
      cliente_email: 'ventas@minimarket.com',
      fecha_de_emision: formatearFecha(new Date()),
      moneda: 'PEN',
      porcentaje_de_igv: 18.0,
      ...totales,
      documento_que_se_modifica_tipo: '03', // Boleta
      documento_que_se_modifica_serie: 'B001',
      documento_que_se_modifica_numero: '1',
      tipo_de_nota_de_credito: TIPO_NOTA_CREDITO.ANULACION_OPERACION,
      enviar_automaticamente_a_la_sunat: true,
      enviar_automaticamente_al_cliente: true,
      items,
    });

    console.log('✓ Nota de Crédito emitida exitosamente!');
    console.log('  - Aceptada por SUNAT:', resultado.aceptada_por_sunat);
    console.log('  - Documento modificado: Boleta B001-1');
    console.log('  - Motivo: Anulación de operación');
    console.log('  - Total:', totales.total, 'PEN');
    console.log('  - Enlace PDF:', resultado.enlace_del_pdf);
  } catch (error: any) {
    console.error('✗ Error:', error.message);
  }
}

/**
 * EJEMPLO 5: Consultar Comprobante
 */
async function ejemploConsultar() {
  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  try {
    console.log('\n=== EJEMPLO 5: CONSULTAR COMPROBANTE ===\n');

    const resultado = await client.consultarComprobante('03', 'B001', 1);

    console.log('✓ Comprobante encontrado!');
    console.log('  - Tipo: Boleta');
    console.log('  - Serie-Número: B001-1');
    console.log('  - Estado SUNAT:', resultado.sunat_description);
    console.log('  - Aceptada:', resultado.aceptada_por_sunat);
    console.log('  - Enlace PDF:', resultado.enlace_del_pdf);
  } catch (error: any) {
    console.error('✗ Error:', error.message);
  }
}

/**
 * EJEMPLO 6: Validación de Documentos
 */
async function ejemploValidacion() {
  console.log('\n=== EJEMPLO 6: VALIDACIÓN DE DOCUMENTOS ===\n');

  const client = new NubefactClient({
    token: process.env.NUBEFACT_TOKEN || 'tu_token_aqui',
    ruc: process.env.NUBEFACT_RUC || 'tu_ruc_aqui',
  });

  // Este ejemplo debe fallar por DNI inválido
  try {
    console.log('Intentando emitir boleta con DNI inválido...');

    const items = [
      NubefactClient.crearItem({
        codigo: 'TEST',
        descripcion: 'Producto de prueba',
        cantidad: 1,
        valorUnitario: 100.0,
      }),
    ];

    const totales = NubefactClient.calcularTotalesItems(items);

    await client.emitirBoleta({
      serie: 'B001',
      numero: 999,
      cliente_tipo_de_documento: TIPO_DOCUMENTO.DNI,
      cliente_numero_de_documento: '123', // DNI inválido (muy corto)
      cliente_denominacion: 'Test Cliente',
      cliente_direccion: 'Test Dirección',
      fecha_de_emision: formatearFecha(new Date()),
      moneda: 'PEN',
      porcentaje_de_igv: 18.0,
      ...totales,
      enviar_automaticamente_a_la_sunat: false,
      enviar_automaticamente_al_cliente: false,
      items,
    });
  } catch (error: any) {
    console.log('✓ Validación funcionando correctamente');
    console.log('  - Error capturado:', error.message);
    console.log('  - Tipo de error:', error.name);
  }
}

/**
 * Función principal
 */
async function main() {
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  SISTEMA DE FACTURACIÓN ELECTRÓNICA - NUBEFACT v2.0         ║');
  console.log('║  Soporta Boletas con RUC y DNI                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');

  // Verificar credenciales
  if (
    !process.env.NUBEFACT_TOKEN ||
    process.env.NUBEFACT_TOKEN === 'tu_token_aqui' ||
    !process.env.NUBEFACT_RUC ||
    process.env.NUBEFACT_RUC === 'tu_ruc_aqui'
  ) {
    console.log('\n⚠️  ATENCIÓN: Configura tus credenciales primero\n');
    console.log('Pasos:');
    console.log('1. Copia .env.example a .env');
    console.log('2. Edita .env con tus credenciales de NubeFact:');
    console.log('   NUBEFACT_TOKEN=tu_token_real');
    console.log('   NUBEFACT_RUC=tu_ruc_real');
    console.log('3. Ejecuta: pnpm dev\n');
    console.log('Los ejemplos están comentados para evitar emisiones accidentales.');
    console.log('Descomenta los que quieras probar en src/ejemplos.ts\n');
    return;
  }

  // DESCOMENTA LOS EJEMPLOS QUE QUIERAS EJECUTAR:

  // await ejemploBoletaConDNI();
  // await ejemploBoletaConRUC();
  // await ejemploFactura();
  // await ejemploNotaCredito();
  // await ejemploConsultar();
  await ejemploValidacion();

  console.log('\n✓ Ejemplos completados\n');
}

// Ejecutar
main().catch((error) => {
  console.error('\n✗ Error fatal:', error);
  process.exit(1);
});
