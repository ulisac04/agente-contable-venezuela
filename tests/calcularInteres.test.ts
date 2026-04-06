import { describe, it, expect } from 'vitest';
import { calcularInteresTool } from '../src/agent/tools/calcularInteres.js';

describe('calcularInteres', () => {
  it('calcula interés simple correctamente', async () => {
    // I = 10000 * 12% * 1 año = 1200
    const resultado = await calcularInteresTool.invoke({
      capital: 10000,
      tasaAnual: 12,
      tiempo: 12,
      unidadTiempo: 'meses',
      tipo: 'simple',
    });
    expect(resultado).toContain('1.200');
    expect(resultado).toContain('11.200');
  });

  it('calcula interés compuesto mensual', async () => {
    const resultado = await calcularInteresTool.invoke({
      capital: 10000,
      tasaAnual: 12,
      tiempo: 1,
      unidadTiempo: 'años',
      tipo: 'compuesto',
      periodosCap: 12,
    });
    expect(resultado).toContain('Compuesto');
    expect(resultado).toContain('mensual');
  });

  it('calcula interés en días', async () => {
    const resultado = await calcularInteresTool.invoke({
      capital: 5000,
      tasaAnual: 10,
      tiempo: 90,
      unidadTiempo: 'dias',
      tipo: 'simple',
    });
    expect(resultado).toContain('Interés Simple');
  });
});
