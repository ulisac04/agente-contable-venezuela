import { describe, it, expect } from 'vitest';
import { convertirDivisaTool } from '../src/agent/tools/convertirDivisa.js';

describe('convertirDivisa', () => {
  it('convierte USD a VES', async () => {
    const resultado = await convertirDivisaTool.invoke({ monto: 100, de: 'USD', a: 'VES', tasa: 36 });
    expect(resultado).toContain('3.600');
    expect(resultado).toContain('VES');
  });

  it('convierte Bs a USD', async () => {
    const resultado = await convertirDivisaTool.invoke({ monto: 3600, de: 'VES', a: 'USD', tasa: 0.027778 });
    expect(resultado).toContain('100');
  });

  it('acepta "Bs" como alias de VES', async () => {
    const resultado = await convertirDivisaTool.invoke({ monto: 50, de: 'USD', a: 'Bs', tasa: 36 });
    expect(resultado).toContain('VES');
  });

  it('misma moneda devuelve mensaje sin conversión', async () => {
    const resultado = await convertirDivisaTool.invoke({ monto: 100, de: 'USD', a: 'USD', tasa: 1 });
    expect(resultado).toContain('ya está en USD');
  });
});
