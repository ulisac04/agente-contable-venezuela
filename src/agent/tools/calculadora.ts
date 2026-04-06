import { tool } from '@langchain/core/tools';
import { z } from 'zod';

export const calculadoraTool = tool(
  async ({ expresion }) => {
    try {
      const resultado = Function(`"use strict"; return (${expresion})`)() as number;
      if (typeof resultado !== 'number' || !isFinite(resultado)) {
        return 'Error: la expresión no produjo un número válido.';
      }
      return `Resultado de "${expresion}" = ${resultado.toLocaleString('es-VE', { maximumFractionDigits: 4 })}`;
    } catch {
      return `Error al evaluar la expresión: "${expresion}". Verifica la sintaxis.`;
    }
  },
  {
    name: 'calculadora',
    description:
      'Evalúa expresiones matemáticas generales. Úsala como fallback cuando ninguna otra herramienta aplique. Ejemplo: "1500 * 0.16" o "(3000 - 500) / 12".',
    schema: z.object({
      expresion: z.string().describe('Expresión matemática a evaluar. Usa operadores: +, -, *, /, **, %.'),
    }),
  }
);
