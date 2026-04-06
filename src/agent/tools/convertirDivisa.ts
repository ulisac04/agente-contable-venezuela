import { tool } from '@langchain/core/tools';
import { z } from 'zod';

const MONEDAS = ['USD', 'EUR', 'COP', 'VES', 'BS'] as const;
type Moneda = (typeof MONEDAS)[number];

function normalizarMoneda(m: string): Moneda {
  const upper = m.toUpperCase().trim();
  if (upper === 'BS' || upper === 'BOLIVARES' || upper === 'BOLÍVARES') return 'VES';
  return upper as Moneda;
}

export const convertirDivisaTool = tool(
  async ({ monto, de, a, tasa }) => {
    const origen = normalizarMoneda(de);
    const destino = normalizarMoneda(a);

    if (origen === destino) {
      return `El monto ya está en ${destino}: ${monto.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`;
    }

    const resultado = monto * tasa;

    const lines = [
      `Conversión de ${origen} a ${destino}`,
      `─────────────────────────────`,
      `Monto original : ${monto.toLocaleString('es-VE', { minimumFractionDigits: 2 })} ${origen}`,
      `Tasa aplicada  : 1 ${origen} = ${tasa.toLocaleString('es-VE', { minimumFractionDigits: 2 })} ${destino}`,
      `Resultado      : ${resultado.toLocaleString('es-VE', { minimumFractionDigits: 2 })} ${destino}`,
    ];

    return lines.join('\n');
  },
  {
    name: 'convertir_divisa',
    description:
      'Convierte montos entre divisas: USD, EUR, COP, VES (Bolívares). El usuario debe indicar la tasa de cambio actual ya que no se conecta a APIs externas.',
    schema: z.object({
      monto: z.number().positive().describe('Monto a convertir.'),
      de: z.string().describe('Moneda de origen. Ejemplos: USD, EUR, COP, VES, Bs.'),
      a: z.string().describe('Moneda de destino. Ejemplos: USD, EUR, COP, VES, Bs.'),
      tasa: z.number().positive().describe('Tasa de cambio: cuántas unidades de la moneda destino equivalen a 1 unidad de la moneda origen.'),
    }),
  }
);
