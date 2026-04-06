import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// Valor UT vigente — actualizar según publicación del SENIAT en Gaceta Oficial
const UT_POR_DEFECTO = 9;

export const calcularUnidadTributariaTool = tool(
  async ({ monto, operacion, valorUT }) => {
    const ut = valorUT ?? UT_POR_DEFECTO;
    const fmt = (n: number, dec = 2) =>
      n.toLocaleString('es-VE', { minimumFractionDigits: dec, maximumFractionDigits: dec });

    if (operacion === 'aUT') {
      const resultado = monto / ut;
      return [
        `Conversión Bolívares → UT`,
        `─────────────────────────────────`,
        `Monto en Bs.  : Bs. ${fmt(monto)}`,
        `Valor UT      : Bs. ${fmt(ut)}`,
        `Resultado     : ${fmt(resultado, 4)} UT`,
      ].join('\n');
    } else {
      const resultado = monto * ut;
      return [
        `Conversión UT → Bolívares`,
        `─────────────────────────────────`,
        `Monto en UT   : ${fmt(monto, 4)} UT`,
        `Valor UT      : Bs. ${fmt(ut)}`,
        `Resultado     : Bs. ${fmt(resultado)}`,
      ].join('\n');
    }
  },
  {
    name: 'calcular_unidad_tributaria',
    description:
      'Convierte montos entre Bolívares y Unidades Tributarias (UT) venezolanas. El valor de la UT lo publica el SENIAT en Gaceta Oficial. Si el usuario no lo indica, se usa el valor por defecto configurado.',
    schema: z.object({
      monto: z.number().positive().describe('Monto a convertir.'),
      operacion: z
        .enum(['aUT', 'deUT'])
        .describe('"aUT" para convertir Bs. a UT. "deUT" para convertir UT a Bs.'),
      valorUT: z
        .number()
        .positive()
        .optional()
        .describe('Valor actual de la UT en Bs. Si no se indica, se usa el valor por defecto.'),
    }),
  }
);
