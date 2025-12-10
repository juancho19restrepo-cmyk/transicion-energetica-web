// assets/js/calculadora.js
// Lógica para estimar la proporción renovable y calcular el kWh renovable del usuario.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('calc-form');
  const resultadoDiv = document.getElementById('resultado');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    resultadoDiv.innerHTML = 'Calculando...';
    const consumo = Number(document.getElementById('consumo').value) || 0;
    const pais = (document.getElementById('pais').value || '').trim();

    try {
      const data = await loadCSV(); // carga global
      if (!data || data.length === 0) throw new Error('Dataset vacío');

      // Determinar último año disponible
      const años = data.map(r => Number(r['year'] || r['Year'] || r['Year_'] || r['YEAR'])).filter(Boolean);
      const lastYear = Math.max(...años);

      // Filtrar por país si el usuario lo indicó (buscar en campos country, Country)
      let filas = data.filter(r => Number(r['year'] || r['Year']) === lastYear);
      if (pais) {
        filas = filas.filter(r => {
          const c = (r['country'] || r['Country'] || '').toString().toLowerCase();
          return c.includes(pais.toLowerCase());
        });
        if (filas.length === 0) {
          resultadoDiv.innerHTML = 'No hay datos para el país indicado en el último año. Se usará el dato global.';
          filas = data.filter(r => Number(r['year'] || r['Year']) === lastYear);
        }
      }

      // Campos que sumaremos como renovable (ajusta si en tu CSV los nombres están distintos)
      const camposRen = [
        'wind-generation',
        'solar-energy-consumption',
        'hydropower-consumption',
        'biofuel-production',
        'modern-renewable-energy-consumption',
        'installed-geothermal-capacity'
      ];

      // Sumar renovables y total (si existe total en dataset)
      let totalRen = 0;
      filas.forEach(f => {
        camposRen.forEach(c => {
          if (f[c] !== undefined && f[c] !== null && f[c] !== '') {
            totalRen += Number(f[c]) || 0;
          }
        });
      });

      // Intentar obtener total de producción si hay campos
      const totalCandidates = ['total-electricity-generation','total_production','Total','electricity_generation','total'];
      let totalProd = 0;
      filas.forEach(f => {
        totalCandidates.forEach(tc => {
          if (f[tc] !== undefined && f[tc] !== null && f[tc] !== '') {
            totalProd += Number(f[tc]) || 0;
          }
        });
      });
      if (totalProd === 0) totalProd = totalRen || 1; // evitar división por cero

      const share = totalProd > 0 ? (totalRen / totalProd) : 0;
      const userRenewKwh = consumo * share;
      const userPercent = share * 100;

      resultadoDiv.innerHTML = `
        <div>
          <strong>Año base:</strong> ${lastYear}<br>
          <strong>Proporción renovable estimada (según dataset):</strong> ${ (userPercent).toFixed(2) } %<br>
          <strong>kWh renovables estimados para tu consumo:</strong> ${ userRenewKwh.toFixed(2) } kWh
        </div>
      `;

    } catch (err) {
      console.error(err);
      resultadoDiv.innerHTML = 'Error al calcular: ' + err.message;
    }
  });
});
