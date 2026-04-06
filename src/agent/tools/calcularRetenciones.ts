import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// Retenciones Venezuela según providencias SENIAT
const RETENCIONES_ISLR: Record<string, { descripcion: string; porcentaje: number }> = {
  honorarios_profesionales:   { descripcion: 'Honorarios profesionales',         porcentaje: 0.03 },
  servicios:                  { descripcion: 'Servicios en general',              porcentaje: 0.02 },
  arrendamiento_inmueble:     { descripcion: 'Arrendamiento de inmuebles',        porcentaje: 0.05 },
  arrendamiento_mueble:       { descripcion: 'Arrendamiento de bienes muebles',   porcentaje: 0.03 },
  comisiones_mercantiles:     { descripcion: 'Comisiones mercantiles',            porcentaje: 0.03 },
  publicidad_propaganda:      { descripcion: 'Publicidad y propaganda',           porcentaje: 0.01 },
  transporte_carga:           { descripcion: 'Transporte de carga',               porcentaje: 0.01 },
  construccion:               { descripcion: 'Obras y construcción',              porcentaje: 0.02 },
  compra_fondos_comercio:     { descripcion: 'Compra de fondos de comercio',      porcentaje: 0.03 },
};

export const calcularRetencionesTool = tool(
  async ({ monto, tipoRetencion, porcentajePersonalizado }) => {
    const fmt = (n: number) =>
      n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // ── Retención IVA ────────────────────────────────────────────────────────
    if (tipoRetencion === 'iva_75' || tipoRetencion === 'iva_100') {
      const ivaBase = monto * 0.16;
      const porcentaje = tipoRetencion === 'iva_75' ? 0.75 : 1.0;
      const retencion = ivaBase * porcentaje;
      const ivaNoRetenido = ivaBase - retencion;
      const pagoProveedor = monto + ivaNoRetenido;

      const lines = [
        `Retención de IVA (${(porcentaje * 100).toFixed(0)}%)`,
        `──────────────────────────────────────`,
        `Monto base (sin IVA)    : Bs. ${fmt(monto)}`,
        `IVA facturado (16%)     : Bs. ${fmt(ivaBase)}`,
        `Retención IVA           : Bs. ${fmt(retencion)}  (${(porcentaje * 100).toFixed(0)}% del IVA)`,
        `IVA no retenido         : Bs. ${fmt(ivaNoRetenido)}`,
        `─────────────────────────────────────`,
        `Pago al proveedor       : Bs. ${fmt(pagoProveedor)}`,
        `Comprobante de retención: Bs. ${fmt(retencion)}`,
      ];
      return lines.join('\n');
    }

    // ── Retención ISLR ───────────────────────────────────────────────────────
    const config = tipoRetencion === 'islr_personalizado'
      ? { descripcion: 'Personalizado', porcentaje: (porcentajePersonalizado ?? 3) / 100 }
      : RETENCIONES_ISLR[tipoRetencion];

    if (!config) {
      return `Tipo de retención desconocido: "${tipoRetencion}". Opciones ISLR: ${Object.keys(RETENCIONES_ISLR).join(', ')}`;
    }

    const retencion = monto * config.porcentaje;
    const pagoNeto = monto - retencion;

    const lines = [
      `Retención ISLR — ${config.descripcion}`,
      `──────────────────────────────────────────────`,
      `Monto del pago          : Bs. ${fmt(monto)}`,
      `Tasa de retención       : ${(config.porcentaje * 100).toFixed(1)}%`,
      `Retención ISLR          : Bs. ${fmt(retencion)}`,
      `──────────────────────────────────────────────`,
      `Pago neto al beneficiario: Bs. ${fmt(pagoNeto)}`,
      `Enterado al SENIAT       : Bs. ${fmt(retencion)}`,
    ];

    return lines.join('\n');
  },
  {
    name: 'calcular_retenciones',
    description:
      'Calcula retenciones venezolanas de IVA y de ISLR. Para IVA usa "iva_75" (75%) o "iva_100" (100%). Para ISLR usa el tipo de actividad: honorarios_profesionales, servicios, arrendamiento_inmueble, arrendamiento_mueble, comisiones_mercantiles, publicidad_propaganda, transporte_carga, construccion, o "islr_personalizado" con porcentaje manual.',
    schema: z.object({
      monto: z.number().positive().describe('Monto sujeto a retención en Bs. (sin IVA para retención ISLR).'),
      tipoRetencion: z
        .enum([
          'iva_75',
          'iva_100',
          'honorarios_profesionales',
          'servicios',
          'arrendamiento_inmueble',
          'arrendamiento_mueble',
          'comisiones_mercantiles',
          'publicidad_propaganda',
          'transporte_carga',
          'construccion',
          'compra_fondos_comercio',
          'islr_personalizado',
        ])
        .describe('Tipo de retención a aplicar.'),
      porcentajePersonalizado: z
        .number()
        .positive()
        .optional()
        .describe('Porcentaje de retención ISLR si se usa "islr_personalizado". Ejemplo: 5 para 5%.'),
    }),
  }
);
