// === VARIABLES GLOBALES ===
let inventarioOriginal = []; // Almacena los datos del JSON de hilos
let revisiones = []; // Guarda las revisiones ingresadas por el usuario
const PRECIO_POR_HILO = 960; // Precio fijo de cada hilo

// === CARGA DE INVENTARIO DESDE JSON ===
fetch('src/inventario_hilos_dmc.json')
  .then(response => response.json())
  .then(data => {

    const guardado = localStorage.getItem("inventarioActual");
inventarioOriginal = guardado ? JSON.parse(guardado) : data;

const tbody = document.querySelector('#tabla-inventario tbody');
tbody.innerHTML = "";

inventarioOriginal.forEach(hilo => {
  const row = document.createElement('tr');
  row.setAttribute('data-codigo', hilo.codigo_color);

  row.innerHTML = `
    <td>${hilo.codigo_color}</td>
    <td>${hilo.descripcion}</td>
    <td><div class="color-preview" style="background-color:#${hilo.color};"></div></td>
    <td>${hilo.Cantidad}</td>
    <td class="resultado"></td>
  `;
  tbody.appendChild(row);
});

  })
  .catch(error => console.error('Error al cargar JSON:', error));

// === GALERÍA DE IMÁGENES (MODAL CON JQUERY) ===
const imagenes = [
  "imagenes/hilo1.jpeg",
  "imagenes/hilo2.jpeg",
  "imagenes/hilo3.jpeg",
  "imagenes/hilo4.jpeg"
];

let indexActual = 0;

$(document).ready(function () {
  // Al hacer clic en miniatura, muestra imagen en modal
$(".miniatura").click(function () {
  indexActual = parseInt($(this).attr("data-index"));
  mostrarImagen(indexActual);
  $(".modal").fadeIn(); // Se muestra el modal (centrado si CSS es correcto)
});

  // Navegación hacia la siguiente imagen
  $("#next").click(function () {
    indexActual = (indexActual + 1) % imagenes.length;
    mostrarImagen(indexActual);
  });

  // Navegación hacia la imagen anterior
  $("#prev").click(function () {
    indexActual = (indexActual - 1 + imagenes.length) % imagenes.length;
    mostrarImagen(indexActual);
  });

  // Cierra el modal
  $(".cerrar").click(function () {
    $(".modal").fadeOut();
  });

  function mostrarImagen(index) {
    $(".image-modal").attr("src", imagenes[index]);
  }
});

// === FUNCIONES AUXILIARES ===
function obtenerDatosFormulario() {
  return {
    codigo: document.getElementById("codigo").value.trim().toLowerCase(),
    cantidad: parseFloat(document.getElementById("cantidad").value)
  };
}

function buscarHilo(codigo) {
  return inventarioOriginal.find(item => item.codigo_color.trim().toLowerCase() === codigo);
}

function limpiarResumenDeCodigo(codigo) {
  document.querySelectorAll("#tablaCheck tr, #tablaCross tr").forEach(fila => {
    if (fila.children[0]?.textContent.trim() === codigo) {
      fila.remove();
    }
  });
}

// === ACTUALIZAR RESUMEN DE STOCK ===
function actualizarResumenYCosto() {
  const tablaSuficiente = document.getElementById("tablaSuficiente");
  const tablaInsuficiente = document.getElementById("tablaInsuficiente");
  const tablaSinStock = document.getElementById("tablaSinStock");
  tablaSuficiente.innerHTML = "";
  tablaInsuficiente.innerHTML = "";
  tablaSinStock.innerHTML = "";

  let totalSolicitado = 0;
  let totalFaltante = 0;

  const filas = document.querySelectorAll("#tabla-inventario tbody tr");

  filas.forEach(fila => {
    const codigoFila = fila.children[0].textContent.trim();
    const disponible = parseFloat(fila.children[3].textContent);
    const resultado = fila.children[4].textContent.trim();
    const revisado = revisiones.find(r => r.codigo === codigoFila.toLowerCase());

    if (revisado && !isNaN(disponible)) {
      const faltante = Math.max(0, revisado.cantidad - disponible);
      totalSolicitado += revisado.cantidad;
      totalFaltante += faltante;

      const nuevaFila = document.createElement("tr");

      if (resultado === "✔") {
        nuevaFila.innerHTML = `<td>${codigoFila}</td><td style="color: green;">✔</td>`;
        tablaSuficiente.appendChild(nuevaFila);
      } else if (resultado === "❌") {
        nuevaFila.innerHTML = `
          <td>${codigoFila}</td>
          <td>${revisado.cantidad}</td>
          <td>${disponible}</td>
          <td>${faltante.toFixed(2)}</td>
          <td style="color:red;">❌</td>`;
        if (disponible === 0) {
          tablaSinStock.appendChild(nuevaFila);
        } else {
          tablaInsuficiente.appendChild(nuevaFila);
        }
      }
    }
  });

  document.getElementById("costoTotal").textContent = `$${(totalSolicitado * PRECIO_POR_HILO).toLocaleString()}`;
  document.getElementById("costoFaltante").textContent = `$${(totalFaltante * PRECIO_POR_HILO).toLocaleString()}`;
  document.getElementById("resumen").style.display = "block";
}

// === REGISTRO Y ACTUALIZACIÓN DE RESULTADOS ===
document.getElementById("btnRegistrar").addEventListener("click", function () {
  const { codigo, cantidad } = obtenerDatosFormulario();
  const filas = document.querySelectorAll("#tabla-inventario tbody tr");
  let encontrado = false;

  revisiones = revisiones.filter(r => r.codigo !== codigo); // Quitar revisiones anteriores

  filas.forEach(fila => {
    const codigoFila = fila.children[0].textContent.trim().toLowerCase();
    const cantidadDisponible = parseFloat(fila.children[3].textContent);
    const resultadoCelda = fila.children[4];

    if (codigoFila === codigo) {
      encontrado = true;
      revisiones.push({ codigo: codigoFila, cantidad });
      resultadoCelda.textContent = cantidad <= cantidadDisponible ? "✔" : "❌";
      resultadoCelda.style.color = cantidad <= cantidadDisponible ? "green" : "red";
    }
  });

  if (!encontrado) {
    alert("Código no encontrado en el inventario.");
  } else {
    actualizarResumenYCosto();
    mostrarMiniaturaHilo(codigo);
  }

  function mostrarMiniaturaHilo(codigo) {
    const ruta = `./imagenes/${codigo}.jpeg`;
    if ($(`#preview-hilos img[data-codigo="${codigo}"]`).length === 0) {
      const div = $(`
        <div class="preview-group" data-codigo="${codigo}">
          <img src="${ruta}" alt="Hilo ${codigo}" data-codigo="${codigo}">
          <span>${codigo}</span>
        </div>`);

      const contenedor = $('#preview-hilos');
      let insertado = false;

      contenedor.children('.preview-group').each(function () {
        const actual = parseInt($(this).attr('data-codigo'), 10);
        if (codigo < actual) {
          $(this).before(div);
          insertado = true;
          return false;
        }
      });

      if (!insertado) contenedor.append(div);
    }
  }
});

// === EXPORTAR RESULTADOS A JSON ===
document.getElementById("btnExportar").addEventListener("click", function () {
  const datos = { con_stock: [], sin_stock: [] };

  document.querySelectorAll("#tablaCheck tr").forEach(fila => {
    const celdas = fila.querySelectorAll("td");
    if (celdas.length)
      datos.con_stock.push({ codigo: celdas[0].textContent.trim(), resultado: celdas[1].textContent.trim() });
  });

  document.querySelectorAll("#tablaCross tr").forEach(fila => {
    const celdas = fila.querySelectorAll("td");
    if (celdas.length >= 5)
      datos.sin_stock.push({
        codigo: celdas[0].textContent.trim(),
        solicitado: parseFloat(celdas[1].textContent.trim()),
        disponible: parseFloat(celdas[2].textContent.trim()),
        faltante: parseFloat(celdas[3].textContent.trim()),
        resultado: celdas[4].textContent.trim()
      });
  });

  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resultados_inventario.json";
  a.click();
  URL.revokeObjectURL(url);
});

// === REESTABLECER FORMULARIO Y DATOS ===
document.getElementById("btnReestablecer").addEventListener("click", function () {
  // Mostrar mensaje de confirmación antes de ejecutar
  const confirmar = confirm("¿Estás seguro de que deseas reestablecer el inventario y borrar los datos?");
  if (!confirmar) return; // Si el usuario cancela, no hace nada

  // Limpiar revisiones
  revisiones = [];
  document.querySelectorAll("#tabla-inventario .resultado").forEach(celda => {
    celda.textContent = "";
    celda.style.color = "";
  });
  document.getElementById("tablaCheck").innerHTML = "";
  document.getElementById("tablaCross").innerHTML = "";
  document.getElementById("costoTotal").textContent = "-";
  document.getElementById("costoFaltante").textContent = "-";
  document.getElementById("codigo").value = "";
  document.getElementById("cantidad").value = "";
  document.getElementById("preview-hilos").innerHTML = "";
  $('.btn-filtro').removeClass('active');
  filtrosActivos = [];
});

// === FILTRADO POR GRUPO DE COLORES ===
const gruposColores = {
  G1: ["B5200", "Blanc", "3865"],
  G2: ["Ecru", "822", "3033"],
  G3: ["761", "760", "3712", "3328", "347", "353", "352", "351", "350", "349", "817", "816", "815", "777", "666", "321", "304", "498", "815", "814", "894", "893", "892", "891", "956", "957", "309"],
  G4: ["666", "321", "817", "816", "815", "814", "777", "815", "814", "777", "815", "814", "777", "602", "601", "600", "3685", "3687", "3689", "3806"],
  G5: ["3708", "718", "917", "915", "913", "911", "910", "909", "3812", "912", "911", "910", "909"],
  G6: ["3770", "3824", "3341", "3340", "608", "606", "951", "3853", "3854", "3855", "977", "976", "3826", "3827", "712", "3823", "3856"],
  G7: ["727", "726", "725", "744", "743", "742", "741", "740", "972", "970", "971", "3820", "3852", "3851", "3821", "307", "973"],
  G8: ["3348", "3347", "3346", "3345", "3346", "3347", "3348", "3819", "3818", "3817", "3816", "3815", "3814", "469", "470", "471", "472", "907", "906", "905", "904", "903", "472", "471", "470", "469"],
  G9: ["503", "502", "501", "500", "501", "502", "503", "504", "959", "958", "3811", "3810", "3809", "3808"],
  G10: ["3846", "3845", "3844", "3843", "3842", "3841", "3840", "3839", "3838", "3844", "3845", "3846", "992", "993", "3811"],
  G11: ["775", "3841", "3325", "3755", "3840", "3839", "3841", "3842", "775", "996", "995", "3843", "3844", "3845", "3846"],
  G12: ["312", "322", "336", "791", "797", "820", "823", "939", "995", "996"],
  G13: ["930", "931", "932", "3750", "3752", "3753", "312", "311", "310"],
  G14: ["208", "209", "210", "211", "3837", "3838", "3839", "3840"],
  G15: ["550", "552", "553", "554", "3835", "3836", "3837", "3838"],
  G16: ["301", "400", "433", "434", "435", "436", "437", "738", "739", "740", "741", "742", "743", "744"],
  G17: ["762", "415", "318", "317", "413", "414", "3799", "310", "535", "3031", "3032", "3033"],
  G18: ["310", "3799", "3371"],
  G19: ["4075", "4170", "4180", "4250", "4255", "4260", "4265", "4270", "4280", "4285"],
  G20: ["E168", "E3852", "E3849", "E3821", "E3822", "E3856", "E310", "E317"]
};

let filtrosActivos = [];

$(document).ready(function () {
  $('.btn-filtro').click(function () {
    const grupo = $(this).data('grupo');
    $(this).toggleClass('active');
    filtrosActivos.includes(grupo)
      ? filtrosActivos = filtrosActivos.filter(g => g !== grupo)
      : filtrosActivos.push(grupo);
    aplicarFiltros();
  });

  $('#mostrar-todos').click(function () {
    $('.btn-filtro').removeClass('active');
    filtrosActivos = [];
    aplicarFiltros();
  });

  function aplicarFiltros() {
    const codigosPermitidos = new Set();
    filtrosActivos.forEach(grupo => gruposColores[grupo]?.forEach(c => codigosPermitidos.add(c)));
    $('#tabla-inventario tbody tr').each(function () {
      const codigoFila = $(this).find('td:first').text().trim();
      $(this).toggle(filtrosActivos.length === 0 || codigosPermitidos.has(codigoFila));
    });
  }
});

document.getElementById("formAgregarDirecto").addEventListener("submit", function (e) {
  e.preventDefault();

  const codigo = document.getElementById("codigoAgregar").value.trim();
  const cantidad = parseInt(document.getElementById("cantidadAgregar").value, 10);

  if (!codigo || isNaN(cantidad) || cantidad < 1) {
    alert("⚠️ Ingresa un código válido y una cantidad mayor a cero.");
    return;
  }

  const hilo = inventarioOriginal.find(item => item.codigo_color === codigo);

  if (hilo) {
    hilo.Cantidad = parseFloat(hilo.Cantidad) + cantidad; // ✅ conversión segura a número
    localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

    const fila = [...document.querySelectorAll("#tabla-inventario tbody tr")]
      .find(tr => tr.children[0].textContent.trim() === codigo);
    if (fila) fila.children[3].textContent = hilo.Cantidad;

    alert(`✅ Se agregaron ${cantidad} unidades al hilo ${codigo}. Nuevo stock: ${hilo.Cantidad}`);
  } else {
    alert("❌ Código no encontrado en el inventario.");
  }

  this.reset();

  localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

});

document.getElementById("formRestarDirecto").addEventListener("submit", function (e) {
  e.preventDefault();

  const codigo = document.getElementById("codigoRestar").value.trim();
  const cantidad = parseInt(document.getElementById("cantidadRestar").value, 10);

  if (!codigo || isNaN(cantidad) || cantidad < 1) {
    alert("⚠️ Ingresa un código válido y una cantidad mayor a cero.");
    return;
  }

  const hilo = inventarioOriginal.find(item => item.codigo_color === codigo);

  if (!hilo) {
    alert(`❌ Hilo ${codigo} no encontrado en el inventario.`);
    return;
  }

  const stockActual = parseFloat(hilo.Cantidad);

  if (stockActual < cantidad) {
    alert(`⚠️ No hay suficiente stock. Solo hay ${stockActual} unidades disponibles.`);
    return;
  }

  hilo.Cantidad = stockActual - cantidad; // ✅ conversión segura a número y resta
  localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

  const fila = [...document.querySelectorAll("#tabla-inventario tbody tr")]
    .find(tr => tr.children[0].textContent.trim() === codigo);
  if (fila) fila.children[3].textContent = hilo.Cantidad;

  alert(`✅ Se descontaron ${cantidad} unidades del hilo ${codigo}. Nuevo stock: ${hilo.Cantidad}`);
  this.reset();

  localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

});
