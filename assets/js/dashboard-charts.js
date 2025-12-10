// assets/js/dashboard-charts.js
// Construye 4 gráficos usando Chart.js a partir del dataset
// Asegúrate de que loadCSV() esté disponible (main.js) y Chart.js esté cargado

async function buildDashboard() {
  try {
    const data = await loadCSV();
    if (!data || data.length === 0) throw new Error('Dataset vacío');

    // Obtener años ordenados
    const years = Array.from(new Set(data.map(r => Number(r['year'] || r['Year'])).filter(Boolean))).sort((a,b)=>a-b);
    const lastYear = years[years.length - 1];

    // Filtrar filas del último año
    const filasLast = data.filter(r => Number(r['year'] || r['Year']) === lastYear);

    // Sumar producción por fuente (último año)
    const sumField = (rows, keys) => {
      return rows.reduce((s, r) => {
        for (const k of keys) {
          if (r[k] !== undefined && r[k] !== null && r[k] !== '') {
            s += Number(r[k]) || 0;
          }
        }
        return s;
      }, 0);
    };

    const wind = sumField(filasLast, ['wind-generation','wind_generation','wind']);
    const solar = sumField(filasLast, ['solar-energy-consumption','solar_energy','installed-solar-PV-capacity']);
    const hydro = sumField(filasLast, ['hydropower-consumption','hydro','hydropower']);
    const bio = sumField(filasLast, ['biofuel-production','biofuel']);
    const geo = sumField(filasLast, ['installed-geothermal-capacity','geothermal']);

    // --- Gráfico de barras
    new Chart(document.getElementById('barChart'), {
      type: 'bar',
      data: {
        labels: ['Viento','Solar','Hidro','Biocombustibles','Geotérmica'],
        datasets: [{
          label: `Producción ${lastYear}`,
          data: [wind, solar, hydro, bio, geo]
        }]
      },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });

    // --- Gráfico de torta (participación)
    new Chart(document.getElementById('pieChart'), {
      type: 'pie',
      data: {
        labels: ['Viento','Solar','Hidro','Bio','Geo'],
        datasets: [{ data: [wind, solar, hydro, bio, geo] }]
      }
    });

    // --- Gráfico de líneas: capacidad instalada por año (ejemplo eólica y solar)
    const windByYear = years.map(y => sumField(data.filter(r => Number(r['year']||r['Year'])===y), ['cumulative-installed-wind-energy-capacity-gigawatts','wind-generation','wind']));
    const solarByYear = years.map(y => sumField(data.filter(r => Number(r['year']||r['Year'])===y), ['installed-solar-PV-capacity','solar-energy-consumption']));
    const geoByYear = years.map(y => sumField(data.filter(r => Number(r['year']||r['Year'])===y), ['installed-geothermal-capacity']));

    new Chart(document.getElementById('lineChart'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          { label: 'Eólica', data: windByYear, fill: false },
          { label: 'Solar', data: solarByYear, fill: false },
          { label: 'Geotérmica', data: geoByYear, fill: false }
        ]
      },
      options: { responsive: true }
    });

    // --- Gráfico de área: renovable vs convencional (por año)
    const renByYear = years.map(y => sumField(data.filter(r => Number(r['year']||r['Year'])===y), ['modern-renewable-energy-consumption','wind-generation','solar-energy-consumption','hydropower-consumption','biofuel-production']));
    const convByYear = years.map(y => sumField(data.filter(r => Number(r['year']||r['Year'])===y), ['conventional-energy-consumption','fossil-fuel-consumption','coal_consumption','oil_consumption']));

    new Chart(document.getElementById('areaChart'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          { label: 'Renovable', data: renByYear, fill: true },
          { label: 'Convencional', data: convByYear, fill: true }
        ]
      },
      options: { responsive: true }
    });

  } catch (err) {
    console.error('Error dashboard:', err);
    const area = document.getElementById('barChart').parentElement;
    area.innerHTML = '<p>Error cargando dashboard: ' + err.message + '</p>';
  }
}

// ejecutar
document.addEventListener('DOMContentLoaded', buildDashboard);
