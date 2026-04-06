import { tool } from '@langchain/core/tools';
import { z } from 'zod';

const TASAS_IVA: Record<string, number> = {
  general: 0.16,
  reducido: 0.08,
  exento: 0,
  lujo: 0.31,
};

export const calcularIvaTool = tool(
  async ({ monto, tipo, montoIncluyeIva }) => {
    const tasa = TASAS_IVA[tipo] ?? TASAS_IVA.general;
    const porcentaje = tasa * 100;

    let base: number;
    let ivaAmount: number;
    let total: number;

    if (montoIncluyeIva) {
      total = monto;
      base = monto / (1 + tasa);
      ivaAmount = total - base;
    } else {
      base = monto;
      ivaAmount = base * tasa;
      total = base + ivaAmount;
    }

    const fmt = (n: number) => n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const lines = [
      `Cálculo de IVA (${tipo} ${porcentaje}%)`,
      `─────────────────────────────────────`,
      `Base imponible : Bs. ${fmt(base)}`,
      `IVA ${porcentaje}%       : Bs. ${fmt(ivaAmount)}`,
      `Total          : Bs. ${fmt(total)}`,
    ];

    if (tipo === 'exento') {
      lines.push('\nNota: operación exenta de IVA, no genera débito fiscal.');
    }

    return lines.join('\n');
  },
  {
    name: 'calcular_iva',
    description:
      'Calcula el IVA venezolano. Tipos: "general" (16%), "reducido" (8% para alimentos y medicamentos), "exento" (0%), "lujo" (31% para bienes de lujo). Puede calcular desde la base o descontar desde un precio que ya incluye IVA.',
    schema: z.object({
      monto: z.number().positive().describe('Monto en Bolívares.'),
      tipo: z
        .enum(['general', 'reducido', 'exento', 'lujo'])
        .default('general')
        .describe('Tipo de alícuota IVA.'),
      montoIncluyeIva: z
        .boolean()
        .default(false)
        .describe('true si el monto ya incluye IVA y se quiere descontar. false si es base imponible.'),
    }),
  }
);
