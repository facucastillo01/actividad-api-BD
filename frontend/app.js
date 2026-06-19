let paginaActual = 1;
const limitePorPagina = 20;

function DuracionEnMinutos(duracionInput) {
  if (!duracionInput) return "0:00";
  
  let totalSegundos = 0;

  if (typeof duracionInput === "object") {
    const horas = duracionInput.hours || 0;
    const minutos = duracionInput.minutes || 0;
    const segundos = duracionInput.seconds || 0;
    totalSegundos = (horas * 3600) + (minutos * 60) + segundos;
  } 
  else if (typeof duracionInput === "string" && duracionInput.includes(":")) {
    const partes = duracionInput.split(":");
    
    if (partes.length === 3) {
      const horas = parseInt(partes[0], 10) || 0;
      const minutos = parseInt(partes[1], 10) || 0;
      const segundos = parseInt(partes[2], 10) || 0;
      totalSegundos = (horas * 3600) + (minutos * 60) + segundos;
    } else if (partes.length === 2) {
      const minutos = parseInt(partes[0], 10) || 0;
      const segundos = parseInt(partes[1], 10) || 0;
      totalSegundos = (minutos * 60) + segundos;
    }
  } 
  else {
    totalSegundos = parseInt(duracionInput, 10);
    if (isNaN(totalSegundos)) return "0:00";
  }

  const minFinales = Math.floor(totalSegundos / 60);
  const secFinales = totalSegundos % 60;
  
  return `${minFinales}:${secFinales.toString().padStart(2, "0")}`;
}

async function fetchCatalogo(paginaAMostrar) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/catalogo?page=${paginaAMostrar}&limit=${limitePorPagina}`
    );
    
    if (!response.ok) throw new Error("Respuesta del servidor inválida");
    
    let datos = await response.json();
    const tbody = document.getElementById("tabla-body");
    
    let htmlContenido = "";
    
    datos.forEach((item) => {
      htmlContenido += `
      <tr>
        <td class="titulo-cancion">${item.cancion_titulo || 'Sin título'}</td>
        <td class="text-duration">${DuracionEnMinutos(item.duracion)}</td>
        <td>${item.artista_nombre || 'Artista Desconocido'}</td>
        <td><span class="badge bg-dark border border-success text-success">${item.genero_nombre || 'Sin Género'}</span></td>
      </tr>
      `;
    });
    
    tbody.innerHTML = htmlContenido;
    
    document.getElementById("contenedor-tabla").style.display = "block";
    
    const btnCargar = document.getElementById("btn-cargar");
    if (btnCargar) btnCargar.style.display = "none";
    
    paginaActual = paginaAMostrar;
    document.getElementById("indicador-pagina").innerText = `Página ${paginaActual}`;
    
    document.getElementById("btn-anterior").disabled = (paginaActual === 1);
    document.getElementById("btn-siguiente").disabled = (datos.length < limitePorPagina);
    
  } catch (error) {
    console.error("Error al cargar datos:", error);
    alert("No se pudo conectar con el servidor o los datos están corruptos.");
  }
}

document.getElementById("btn-cargar").addEventListener("click", () => fetchCatalogo(1));

document.getElementById("btn-anterior").addEventListener("click", () => {
  if (paginaActual > 1) fetchCatalogo(paginaActual - 1);
});

document.getElementById("btn-siguiente").addEventListener("click", () => {
  fetchCatalogo(paginaActual + 1);
});