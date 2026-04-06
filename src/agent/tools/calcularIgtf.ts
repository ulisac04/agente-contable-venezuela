import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// IGTF: Impuesto a las Grandes Transacciones Financieras
// Ley publicada en Gaceta Oficial. Tasa actual: 3% para personas jurídicas no domiciliadas
// y 2% para el resto en transacciones en divisas.
const TASAS_IGTF: Record<string, number> = {
  persona_juridica_no_domiciliada: 0.03,
  persona_natural: 0.02,
  persona_juridica_domiciliada: 0.02,
};

export const calcularIgtfTool = tool(
  async ({ monto, tipoContribuyente, moneda }) => {
    const tasa = TASAS_IGTF[tipoContribuyente] ?? TASAS_IGTF.persona_natural;
    const porcentaje = tasa * 100;
    const igtf = monto * tasa;
    const total = monto + igtf;

    const fmt = (n: number) => n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const lines = [
      `Cálculo de IGTF — Transacción en ${moneda ?? 'divisa'}`,
      `────────────────────────────────────────────────────`,
      `Tipo contribuyente : ${tipoContribuyente.replace(/_/g, ' ')}`,
      `Tasa IGTF          : ${porcentaje}%`,
      `Monto transacción  : ${fmt(monto)} ${moneda ?? ''}`,
      `IGTF               : ${fmt(igtf)} ${moneda ?? ''}`,
      `Total a pagar      : ${fmt(total)} ${moneda ?? ''}`,
      '',
      'Nota: El IGTF aplica sobre pagos en divisas, criptomonedas o metales preciosos realizados en Venezuela.',
    ];

    return lines.join('\n');
  },
  {
    name: 'calcular_igtf',
    description:
      'Calcula el IGTF (Impuesto a las Grandes Transacciones Financieras) sobre pagos en divisas, criptomonedas o metales preciosos en Venezuela. Tasa 3% para personas jurídicas no domiciliadas, 2% para el resto.',
    schema: z.object({
      monto: z.number().positive().describe('Monto de la transacción.'),
      tipoContribuyente: z
        .enum(['persona_natural', 'persona_juridica_domiciliada', 'persona_juridica_no_domiciliada'])
        .default('persona_natural')
        .describe('Tipo de contribuyente que realiza el pago.'),
      moneda: z.string().optional().describe('Moneda de la transacción (USD, EUR, USDT, etc.).'),
    }),
  }
);
