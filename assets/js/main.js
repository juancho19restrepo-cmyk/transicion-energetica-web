// assets/js/main.js
// Función para cargar el CSV con PapaParse y dejar datos en window.dataset
// Asegúrate de tener el archivo CSV en data/renewable_energy_world_wide_1965_2022.csv

async function loadCSV(path = 'data/renewable_energy_world_wide_1965_2022.csv') {
  return new Promise((resolve, reject) => {
    if (window.dataset && Array.isArray(window.dataset) && window.dataset.length > 0) {
      // ya cargado
      resolve(window.dataset);
      return;
    }
    if (typeof Papa === 'undefined') {
      reject(new Error('PapaParse no está cargado. Incluye la librería en tu HTML.'));
      return;
    }
    Papa.parse(path, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: function(results) {
        window.dataset = results.data;
        console.log('CSV cargado. Filas:', window.dataset.length);
        console.log('Ejemplo fila 0:', window.dataset[0]);
        resolve(window.dataset);
      },
      error: function(err) {
        console.error('Error al cargar CSV:', err);
        reject(err);
      }
    });
  });
}
