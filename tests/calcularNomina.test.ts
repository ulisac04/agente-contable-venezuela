import { describe, it, expect } from 'vitest';
import { calcularNominaTool } from '../src/agent/tools/calcularNomina.js';

describe('calcularNomina', () => {
  it('calcula deducciones básicas del empleado', async () => {
    const resultado = await calcularNominaTool.invoke({
      salarioBase: 10000,
      cargoPatronal: false,
    });
    // SSO 4% = 400, FAOV 1% = 100, INCES 0.5% sobre utilidades (15 días = 5000) = 25
    expect(resultado).toContain('400');
    expect(resultado).toContain('100');
    expect(resultado).toContain('SALARIO NETO');
  });

  it('incluye aportes patronales cuando se solicita', async () => {
    const resultado = await calcularNominaTool.invoke({
      salarioBase: 10000,
      cargoPatronal: true,
    });
    expect(resultado).toContain('APORTES PATRONALES');
    expect(resultado).toContain('COSTO TOTAL');
  });

  it('calcula utilidades con días personalizados', async () => {
    const resultado = await calcularNominaTool.invoke({
      salarioBase: 10000,
      diasUtilidades: 120,
      cargoPatronal: false,
    });
    // 120 días de utilidades = (10000/30) * 120 = 40000
    expect(resultado).toContain('40.000');
  });
});
