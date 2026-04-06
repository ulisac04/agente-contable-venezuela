import { tool } from '@langchain/core/tools';
import { z } from 'zod';

export const calcularDepreciacionTool = tool(
  async ({ costo, valorResidual, vidaUtil, metodo, año }) => {
    const base = costo - valorResidual;
    const fmt = (n: number) =>
      n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (metodo === 'linea_recta') {
      const cuotaAnual = base / vidaUtil;
      const cuotaMensual = cuotaAnual / 12;

      const lines = [
        `Depreciación — Línea Recta`,
        `──────────────────────────────────────`,
        `Costo del activo      : Bs. ${fmt(costo)}`,
        `Valor residual        : Bs. ${fmt(valorResidual)}`,
        `Base depreciable      : Bs. ${fmt(base)}`,
        `Vida útil             : ${vidaUtil} años`,
        ``,
        `Cuota anual           : Bs. ${fmt(cuotaAnual)}`,
        `Cuota mensual         : Bs. ${fmt(cuotaMensual)}`,
      ];

      if (año && año >= 1 && año <= vidaUtil) {
        const depAcumulada = cuotaAnual * año;
        const valorLibros = costo - depAcumulada;
        lines.push(
          ``,
          `Año ${año}:`,
          `  Depreciación acumulada : Bs. ${fmt(depAcumulada)}`,
          `  Valor en libros        : Bs. ${fmt(valorLibros)}`
        );
      }

      return lines.join('\n');
    }

    if (metodo === 'suma_digitos') {
      // Sum of years digits method
      const sumDigitos = (vidaUtil * (vidaUtil + 1)) / 2;
      const lines = [
        `Depreciación — Suma de Dígitos de los Años`,
        `────────────────────────────────────────────────`,
        `Costo del activo      : Bs. ${fmt(costo)}`,
        `Valor residual        : Bs. ${fmt(valorResidual)}`,
        `Base depreciable      : Bs. ${fmt(base)}`,
        `Vida útil             : ${vidaUtil} años`,
        `Suma de dígitos       : ${sumDigitos}`,
        ``,
        `Tabla de depreciación:`,
        `Año | Factor      | Cuota anual         | Valor en libros`,
        `────┼─────────────┼─────────────────────┼────────────────`,
      ];

      let valorLibros = costo;
      for (let i = 1; i <= vidaUtil; i++) {
        const factor = (vidaUtil - i + 1) / sumDigitos;
        const cuota = base * factor;
        valorLibros -= cuota;
        const marcado = año === i ? ' ◄' : '';
        lines.push(
          `  ${String(i).padStart(2)} | ${(factor * 100).toFixed(2).padStart(8)}%   | Bs. ${fmt(cuota).padStart(15)} | Bs. ${fmt(Math.max(0, valorLibros))}${marcado}`
        );
      }

      return lines.join('\n');
    }

    if (metodo === 'doble_declinante') {
      const tasaLinea = 1 / vidaUtil;
      const tasaDoble = tasaLinea * 2;

      const lines = [
        `Depreciación — Doble Cuota sobre Valor en Libros`,
        `─────────────────────────────────────────────────────`,
        `Costo del activo      : Bs. ${fmt(costo)}`,
        `Valor residual        : Bs. ${fmt(valorResidual)}`,
        `Vida útil             : ${vidaUtil} años`,
        `Tasa doble declinante : ${(tasaDoble * 100).toFixed(2)}%`,
        ``,
        `Año | Cuota anual         | Dep. acumulada       | Valor en libros`,
        `────┼─────────────────────┼──────────────────────┼────────────────`,
      ];

      let valorLibros = costo;
      let depAcumulada = 0;

      for (let i = 1; i <= vidaUtil; i++) {
        let cuota = valorLibros * tasaDoble;
        // No depreciar por debajo del valor residual
        if (valorLibros - cuota < valorResidual) {
          cuota = valorLibros - valorResidual;
        }
        depAcumulada += cuota;
        valorLibros -= cuota;
        const marcado = año === i ? ' ◄' : '';
        lines.push(
          `  ${String(i).padStart(2)} | Bs. ${fmt(cuota).padStart(15)} | Bs. ${fmt(depAcumulada).padStart(16)} | Bs. ${fmt(valorLibros)}${marcado}`
        );
        if (valorLibros <= valorResidual) break;
      }

      return lines.join('\n');
    }

    return 'Método de depreciación no reconocido.';
  },
  {
    name: 'calcular_depreciacion',
    description:
      'Calcula la depreciación de activos fijos. Métodos disponibles: "linea_recta" (cuota fija anual), "suma_digitos" (mayor depreciación los primeros años), "doble_declinante" (porcentaje doble sobre valor en libros). Muestra tabla completa por años.',
    schema: z.object({
      costo: z.number().positive().describe('Costo original de adquisición del activo en Bs.'),
      valorResidual: z.number().min(0).describe('Valor residual o de salvamento al final de la vida útil en Bs.'),
      vidaUtil: z.number().int().positive().describe('Vida útil del activo en años.'),
      metodo: z
        .enum(['linea_recta', 'suma_digitos', 'doble_declinante'])
        .default('linea_recta')
        .describe('Método de depreciación a aplicar.'),
      año: z.number().int().positive().optional().describe('Año específico del que se quiere ver el detalle (1 al n).'),
    }),
  }
);
