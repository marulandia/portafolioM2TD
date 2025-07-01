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
  $(".modal")
    .css("display", "flex")
    .hide()
    .fadeIn();
   // Se muestra el modal (centrado si CSS es correcto)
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
  nuevaFila.innerHTML = `
    <td>${codigoFila}</td>
    <td>${disponible}</td>
  `;
  tablaSuficiente.appendChild(nuevaFila);
} else if (resultado === "❌"|| resultado === "⚠️") {
  const faltante = Math.max(0, revisado.cantidad - disponible);

  if (disponible === 0) {
    nuevaFila.innerHTML = `
      <td>${codigoFila}</td>
      <td>${faltante}</td>
    `;
    tablaSinStock.appendChild(nuevaFila);
  } else {
    nuevaFila.innerHTML = `
      <td>${codigoFila}</td>
      <td>${revisado.cantidad}</td>
      <td>${disponible}</td>
      <td>${faltante}</td>
    `;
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
      if (cantidadDisponible >= cantidad) {
        resultadoCelda.textContent = "✔";
        resultadoCelda.style.color = "green";
      } else if (cantidadDisponible > 0) {
        resultadoCelda.textContent = "⚠️";
        resultadoCelda.style.color = "orange";
      } else {
        resultadoCelda.textContent = "❌";
        resultadoCelda.style.color = "red";
      }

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
  document.getElementById("tablaSuficiente").innerHTML = "";
  document.getElementById("tablaInsuficiente").innerHTML = "";
  document.getElementById("tablaSinStock").innerHTML = "";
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
G1: [
  "3713", "761", "760", "3712", "3328", "347", "353", "352",
  "351", "350", "349", "817", "3708", "3706", "3705", "3801",
  "666", "321", "304", "498", "816", "815", "814"
], // === ok ===
  G2: [
  "894", "893", "892", "891", "957", "956", "963", "3716", "962", "961", "3833", "3832", "3831",
  "819", "818", "776", "3326", "899", "335", "309", "326", "3354", "3733", "3731", "3350"
], // === ok ===
  G3: [
  "3689", "3688", "3687", "3803", "3685", "225", "224", "223", "3722",
  "3721", "221", "778", "3727", "316", "3726", "315", "3802", "902",
  "3743", "3042", "3041", "3740", "3836", "3835", "3834"
], // === ok ===
  G4: [
  "3689", "3688", "3687", "3803", "3685", "225", "224", "223", "3722",
  "3721", "221", "778", "3727", "316", "3726", "315", "3802", "902",
  "3743", "3042", "3041", "3740", "3836", "3835", "3834", "154",
  "3806", "3805", "3804", "605", "604", "603", "602", "601", "600",
  "3609", "3608", "3607", "718", "917", "915", "554", "553", "552",
  "550", "211", "210", "209", "208", "3837", "327" 
], // === ok ===
  G5: [
  "3747", "341", "340", "3746", "333", "794", "793", "792", "791",
  "3807", "3840", "3839", "3838", "800", "809", "799", "798", "797",
  "796", "820", "828", "827", "813", "826", "825", "824"
], // === ok ===
  G6: [
  "3756", "775", "3841", "3325", "3755", "334", "322", "312", "311", "336",
  "823", "939", "3753", "3752", "932", "931", "930", "3750", "996", "3843",
  "995", "3846", "3845", "3844"
], // === ok ===
  G7: [
  "3761", "519", "518", "3760", "517", "3842", "747", "3766",
  "807", "806", "3765", "3811", "598", "597", "3810", "3809",
  "3808", "3849", "3848", "3847", "964", "959", "958", "3812"
], // === ok ===
  G8: [
 "3851", "943", "3850", "993", "992", "3814", "991", "564", "563", "562", "561", "3817", "3816",
 "3815", "504", "3813", "503", "502", "501", "500", "928", "927", "926", "3768", "924"
], // === ok ===
  G9: [
  "955", "954", "913", "912", "911", "910", "909", "3818", "966", "369", "368", "320", "367",
  "319", "890", "989", "988", "987", "986", "772", "3348", "3347", "3346", "3345", "895"
], // === ok ===
  G10: [
  "470", "469", "937", "936", "935", "934",
  "3053", "3052", "3051", "524", "523", "522", "520",
  "704", "703", "702", "701", "700", "699",
  "907", "906", "905", "904", "472", "471"
], // === ok ===
  G11: [
  "3364", "3363", "3362", "3819", "581", "580",  "734", "733", "732", "731", "730", 
  "3013", "3012", "3011", "372", "371", "370", "834", "833", "832", "831", "830", "829"
], // === ok ===
  G12: [
  "613", "612", "611", "610",   "3047", "3046", "3045",
  "677", "422", "3828", "869", "420", "783",  "782", "781", "780", "746",   "676", "729", "680",
  "3829", "3822", "3821", "3820", "3852"
], // === ok ===
  G13: [
  "445", "307", "444", "3078",  "727", "726", "725", "3823",
  "745", "744", "743", "742", "741", "740", "973", "972", "971", "970",
  "947", "946", "900", "608", "606", "3824", "3341", "3340"
], // === ok ===
  G14: [
  "3825", "722", "721", "720", "922", "921", "920", "919", "918",
  "3770", "951", "945", "3856", "402", "3776", "301", "400", "300",
  "3855", "3854", "3853", "3827", "977", "976", "3826", "975"
], // === ok ===
  G15: [
  "948", "754", "758", "3778", "356", "3830", "355", "3777", "3779",
  "3859", "3858", "3857", "3774", "950", "3773",
  "3064", "407", "3772", "632", "453", "452", "451", "3861", "3860"
], // === ok ===
  G16: [
  "712", "739", "738",  "437", "436", "435", "434", "433",
  "801", "898", "938", "3371", "543"
], // === ok ===
  G17: [
  "B5200", "BLANC", "3865", "ECRU",   "822", "644", "642", "640", "3866",
  "3033", "3782", "3032", "3024", "3023", "3022",
  "3787", "3021", "3072", "648", "647", "646", "645", "535", "844"
], // === ok ===
  G18: [
  "762", "415", "318", "414",  "317", "413", "3799", "310"
], // === ok ===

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
