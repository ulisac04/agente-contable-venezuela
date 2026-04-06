import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// Deducciones y aportes Venezuela (porcentajes vigentes)
const SSO_EMPLEADO  = 0.04;   // Seguro Social Obligatorio trabajador
const SSO_PATRONAL  = 0.09;   // SSO patronal (riesgo mínimo; puede ser hasta 11%)
const FAOV_EMPLEADO = 0.01;   // Fondo de Ahorro Obligatorio para Vivienda
const FAOV_PATRONAL = 0.02;
const INCES_PATRONAL = 0.02;  // Instituto Nacional de Capacitación y Educación Socialista
const INCES_EMPLEADO = 0.005; // 0.5% sobre utilidades

export const calcularNominaTool = tool(
  async ({
    salarioBase,
    diasUtilidades,
    diasVacaciones,
    mesesServicio,
    cargoPatronal,
  }) => {
    const fmt = (n: number) =>
      n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // ── Deducciones del empleado ─────────────────────────────────────────────
    const ssoEmpleado   = salarioBase * SSO_EMPLEADO;
    const faovEmpleado  = salarioBase * FAOV_EMPLEADO;
    const totalDeduccion = ssoEmpleado + faovEmpleado;
    const salarioNeto   = salarioBase - totalDeduccion;

    // ── Utilidades ──────────────────────────────────────────────────────────
    const utilidades = (salarioBase / 30) * (diasUtilidades ?? 15);
    // INCES sobre utilidades
    const incesEmpleado = utilidades * INCES_EMPLEADO;
    const salarioNetoConInces = salarioNeto - incesEmpleado;

    // ── Vacaciones ──────────────────────────────────────────────────────────
    const diasVac = diasVacaciones ?? Math.min(15 + Math.floor((mesesServicio ?? 12) / 12), 30);
    const vacaciones = (salarioBase / 30) * diasVac;

    // ── Aportes patronales ───────────────────────────────────────────────────
    const ssoPatronal  = cargoPatronal ? salarioBase * SSO_PATRONAL : 0;
    const faovPatronal = cargoPatronal ? salarioBase * FAOV_PATRONAL : 0;
    const incesPatronal = cargoPatronal ? salarioBase * INCES_PATRONAL : 0;
    const totalPatronal = ssoPatronal + faovPatronal + incesPatronal;
    const costoTotal   = salarioBase + totalPatronal;

    const lines = [
      `Cálculo de Nómina — Venezuela`,
      `────────────────────────────────────────────────`,
      `Salario base mensual        : Bs. ${fmt(salarioBase)}`,
      ``,
      `DEDUCCIONES DEL EMPLEADO`,
      `  SSO (${(SSO_EMPLEADO * 100).toFixed(0)}%)               : Bs. ${fmt(ssoEmpleado)}`,
      `  FAOV (${(FAOV_EMPLEADO * 100).toFixed(0)}%)              : Bs. ${fmt(faovEmpleado)}`,
      `  INCES s/utilidades (0.5%) : Bs. ${fmt(incesEmpleado)}`,
      `  Total deducciones         : Bs. ${fmt(totalDeduccion + incesEmpleado)}`,
      `─────────────────────────────────────────────────`,
      `SALARIO NETO A COBRAR       : Bs. ${fmt(salarioNetoConInces)}`,
      ``,
      `BENEFICIOS`,
      `  Utilidades (${diasUtilidades ?? 15} días)        : Bs. ${fmt(utilidades)}`,
      `  Vacaciones (${diasVac} días)          : Bs. ${fmt(vacaciones)}`,
    ];

    if (cargoPatronal) {
      lines.push(
        ``,
        `APORTES PATRONALES`,
        `  SSO patronal (${(SSO_PATRONAL * 100).toFixed(0)}%)        : Bs. ${fmt(ssoPatronal)}`,
        `  FAOV patronal (${(FAOV_PATRONAL * 100).toFixed(0)}%)       : Bs. ${fmt(faovPatronal)}`,
        `  INCES patronal (${(INCES_PATRONAL * 100).toFixed(0)}%)     : Bs. ${fmt(incesPatronal)}`,
        `  Total aportes patronales  : Bs. ${fmt(totalPatronal)}`,
        `──────────────────────────────────────────────────`,
        `COSTO TOTAL PARA LA EMPRESA : Bs. ${fmt(costoTotal)}`
      );
    }

    return lines.join('\n');
  },
  {
    name: 'calcular_nomina',
    description:
      'Calcula la nómina mensual venezolana: deducciones SSO (4%), FAOV (1%), INCES (0.5% sobre utilidades), salario neto, utilidades y vacaciones. Opcionalmente calcula aportes patronales (SSO 9%, FAOV 2%, INCES 2%).',
    schema: z.object({
      salarioBase: z.number().positive().describe('Salario base mensual en Bolívares.'),
      diasUtilidades: z.number().positive().optional().describe('Días de utilidades. Mínimo legal: 15 días. Por defecto 15.'),
      diasVacaciones: z.number().positive().optional().describe('Días de vacaciones. Si no se indica, se calcula por meses de servicio (15 días + 1 día por año adicional).'),
      mesesServicio: z.number().positive().optional().describe('Meses de servicio del empleado (para calcular días de vacaciones automáticamente).'),
      cargoPatronal: z.boolean().default(false).describe('true para incluir el cálculo de aportes patronales y costo total para la empresa.'),
    }),
  }
);
