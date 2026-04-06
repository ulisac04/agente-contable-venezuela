import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// Tarifas ISLR personas naturales - Tarifa N°1 LISLR Venezuela
// Basado en Unidades Tributarias (UT)
interface Tramo {
  desde: number;
  hasta: number;
  porcentaje: number;
  sustraendo: number;
}

const TRAMOS: Tramo[] = [
  { desde: 0,    hasta: 1000,  porcentaje: 0.06, sustraendo: 0   },
  { desde: 1000, hasta: 1500,  porcentaje: 0.09, sustraendo: 15  },
  { desde: 1500, hasta: 2000,  porcentaje: 0.12, sustraendo: 30  },
  { desde: 2000, hasta: 2500,  porcentaje: 0.16, sustraendo: 60  },
  { desde: 2500, hasta: 3000,  porcentaje: 0.20, sustraendo: 100 },
  { desde: 3000, hasta: 4000,  porcentaje: 0.24, sustraendo: 220 },
  { desde: 4000, hasta: 6000,  porcentaje: 0.29, sustraendo: 620 },
  { desde: 6000, hasta: Infinity, porcentaje: 0.34, sustraendo: 920 },
];

export const calcularIslrTool = tool(
  async ({ enriquecimientoNeto, enUT, valorUT }) => {
    const ut = valorUT ?? 9;  // Valor UT por defecto (actualizar según SENIAT)

    // Convertir a UT si vino en bolívares
    const enriquecimientoUT = enUT ? enriquecimientoNeto : enriquecimientoNeto / ut;

    // Deducción personal por carga familiar (valores estándar LISLR)
    // Persona natural: deducción de 774 UT
    const deduccionPersonal = 774;
    const enriquecimientoGravable = Math.max(0, enriquecimientoUT - deduccionPersonal);

    // Buscar tramo
    const tramo = TRAMOS.find(
      (t) => enriquecimientoGravable >= t.desde && enriquecimientoGravable < t.hasta
    ) ?? TRAMOS[TRAMOS.length - 1];

    const islrUT = enriquecimientoGravable * tramo.porcentaje - tramo.sustraendo;
    const islrBs = islrUT * ut;
    const tasaEfectiva = enriquecimientoGravable > 0 ? (islrUT / enriquecimientoGravable) * 100 : 0;

    const fmt = (n: number, dec = 2) => n.toLocaleString('es-VE', { minimumFractionDigits: dec, maximumFractionDigits: dec });

    const lines = [
      `Cálculo de ISLR — Personas Naturales`,
      `─────────────────────────────────────────`,
      `Valor UT utilizado          : Bs. ${fmt(ut)}`,
      `Enriquecimiento neto        : ${fmt(enriquecimientoUT, 2)} UT  (Bs. ${fmt(enriquecimientoUT * ut)})`,
      `Deducción personal          : ${deduccionPersonal} UT`,
      `Enriquecimiento gravable    : ${fmt(enriquecimientoGravable, 2)} UT`,
      ``,
      `Tramo aplicable             : ${tramo.desde} – ${tramo.hasta === Infinity ? '∞' : tramo.hasta} UT al ${(tramo.porcentaje * 100).toFixed(0)}%`,
      `Fórmula: (${fmt(enriquecimientoGravable, 2)} × ${(tramo.porcentaje * 100).toFixed(0)}%) - ${tramo.sustraendo} UT`,
      ``,
      `ISLR a pagar                : ${fmt(islrUT, 2)} UT  =  Bs. ${fmt(islrBs)}`,
      `Tasa efectiva               : ${fmt(tasaEfectiva, 2)}%`,
    ];

    return lines.join('\n');
  },
  {
    name: 'calcular_islr',
    description:
      'Calcula el ISLR (Impuesto Sobre la Renta) para personas naturales en Venezuela usando la Tarifa N°1 de la LISLR con tramos en Unidades Tributarias (UT). Incluye la deducción personal estándar de 774 UT.',
    schema: z.object({
      enriquecimientoNeto: z.number().positive().describe('Enriquecimiento neto anual del contribuyente.'),
      enUT: z.boolean().default(false).describe('true si el monto está expresado en UT, false si está en Bolívares.'),
      valorUT: z.number().positive().optional().describe('Valor actual de la Unidad Tributaria en Bs. Si no se indica, se usa el valor por defecto.'),
    }),
  }
);
