import { tool } from '@langchain/core/tools';
import { z } from 'zod';

export const calcularInteresTool = tool(
  async ({ capital, tasaAnual, tiempo, unidadTiempo, tipo, periodosCap }) => {
    const fmt = (n: number) =>
      n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // Normalizar tiempo a años
    const factores: Record<string, number> = {
      dias: 1 / 365,
      meses: 1 / 12,
      años: 1,
    };
    const tiempoEnAnos = tiempo * (factores[unidadTiempo] ?? 1);
    const tasa = tasaAnual / 100;

    if (tipo === 'simple') {
      const interes = capital * tasa * tiempoEnAnos;
      const montoFinal = capital + interes;

      return [
        `Interés Simple`,
        `──────────────────────────────────────`,
        `Capital inicial   : Bs. ${fmt(capital)}`,
        `Tasa anual        : ${tasaAnual}%`,
        `Tiempo            : ${tiempo} ${unidadTiempo} (${tiempoEnAnos.toFixed(4)} años)`,
        ``,
        `Fórmula: I = C × r × t`,
        `I = ${fmt(capital)} × ${(tasa * 100).toFixed(2)}% × ${tiempoEnAnos.toFixed(4)}`,
        ``,
        `Interés           : Bs. ${fmt(interes)}`,
        `Monto final       : Bs. ${fmt(montoFinal)}`,
      ].join('\n');
    }

    // Interés compuesto
    const n = periodosCap ?? 1; // periodos de capitalización por año
    const montoFinal = capital * Math.pow(1 + tasa / n, n * tiempoEnAnos);
    const interes = montoFinal - capital;
    const tasaEfectivaAnual = (Math.pow(1 + tasa / n, n) - 1) * 100;

    const descripcionCap: Record<number, string> = {
      1: 'anual', 2: 'semestral', 4: 'trimestral',
      12: 'mensual', 52: 'semanal', 365: 'diaria',
    };

    return [
      `Interés Compuesto`,
      `──────────────────────────────────────`,
      `Capital inicial        : Bs. ${fmt(capital)}`,
      `Tasa nominal anual     : ${tasaAnual}%`,
      `Capitalización         : ${descripcionCap[n] ?? n + ' veces/año'}`,
      `Tiempo                 : ${tiempo} ${unidadTiempo} (${tiempoEnAnos.toFixed(4)} años)`,
      ``,
      `Fórmula: M = C × (1 + r/n)^(n×t)`,
      `M = ${fmt(capital)} × (1 + ${(tasa / n * 100).toFixed(4)}%)^${(n * tiempoEnAnos).toFixed(2)}`,
      ``,
      `Tasa efectiva anual    : ${tasaEfectivaAnual.toFixed(4)}%`,
      `Interés generado       : Bs. ${fmt(interes)}`,
      `Monto final            : Bs. ${fmt(montoFinal)}`,
    ].join('\n');
  },
  {
    name: 'calcular_interes',
    description:
      'Calcula intereses simples o compuestos. Permite especificar tiempo en días, meses o años, y para interés compuesto el período de capitalización (1=anual, 2=semestral, 4=trimestral, 12=mensual).',
    schema: z.object({
      capital: z.number().positive().describe('Capital o monto inicial en Bs.'),
      tasaAnual: z.number().positive().describe('Tasa de interés anual en porcentaje. Ejemplo: 12 para 12%.'),
      tiempo: z.number().positive().describe('Duración del período.'),
      unidadTiempo: z
        .enum(['dias', 'meses', 'años'])
        .default('meses')
        .describe('Unidad del tiempo: "dias", "meses" o "años".'),
      tipo: z
        .enum(['simple', 'compuesto'])
        .default('simple')
        .describe('"simple" para interés simple, "compuesto" para interés compuesto.'),
      periodosCap: z
        .number()
        .int()
        .positive()
        .optional()
        .describe('Períodos de capitalización por año (solo interés compuesto). 1=anual, 2=semestral, 4=trimestral, 12=mensual, 365=diario.'),
    }),
  }
);
