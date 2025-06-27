// === VARIABLES GLOBALES ===
let inventarioOriginal = []; // Almacena los datos del JSON de hilos
let revisiones = []; // Guarda las revisiones ingresadas por el usuario
const PRECIO_POR_HILO = 960; // Precio fijo de cada hilo

// === CARGA DE INVENTARIO DESDE JSON ===
fetch('src/inventario_hilos_dmc.json')
  .then(response => response.json())
  .then(data => {
    inventarioOriginal = data; // Se almacena el inventario completo
    const tbody = document.querySelector('#tabla-inventario tbody'); // Sección del HTML donde se agregan filas

    data.forEach(hilo => {
      const row = document.createElement('tr');
      row.setAttribute('data-codigo', hilo.codigo_color); // Asocia el código del hilo como atributo para filtros

      row.innerHTML = `
        <td>${hilo.codigo_color}</td>
        <td>${hilo.descripcion}</td>
        <td><div class="color-preview" style="background-color:#${hilo.color};"></div></td>
        <td>${hilo.Cantidad}</td>
        <td class="resultado"></td>
      `;
      tbody.appendChild(row); // Se inserta la fila en la tabla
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
    $(".modal").fadeIn();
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
  $(".close").click(function () {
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

if (resultado === "✅") {
  nuevaFila.innerHTML = `<td>${codigoFila}</td><td style="color: green;">✔</td>`;
  tablaSuficiente.appendChild(nuevaFila);
} else if (resultado === "❌") {
  // Verifica si hay algo de stock (insuficiente)
  const icono = disponible === 0 ? "❌" : "⚠️";
  const color = disponible === 0 ? "red" : "orange";
  const mensaje = disponible === 0 ? "Sin stock" : "Stock insuficiente";

  nuevaFila.innerHTML = `
    <td>${codigoFila}</td>
    <td>${revisado.cantidad}</td>
    <td>${disponible}</td>
    <td>${faltante.toFixed(2)}</td>
    <td style="color:${color};" title="${mensaje}">${icono}</td>`;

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
      resultadoCelda.textContent = cantidad <= cantidadDisponible ? "✅" : "❌";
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

   // Limpiar resultados en la tabla principal
  document.querySelectorAll("#tabla-inventario .resultado").forEach(celda => {
    celda.textContent = "";
    celda.style.color = "";
  });

    // Limpiar resumen
  document.getElementById("tablaSuficiente").innerHTML = "";
  document.getElementById("tablaInsuficiente").innerHTML = "";
  document.getElementById("tablaSinStock").innerHTML = "";
  document.getElementById("costoTotal").textContent = "-";
  document.getElementById("costoFaltante").textContent = "-";
  
  // Limpiar formulario
  document.getElementById("codigo").value = "";
  document.getElementById("cantidad").value = "";
  
  // Limpiar previews
  document.getElementById("preview-hilos").innerHTML = "";

  // Quitar filtros activos si los hay
  $('.btn-filtro').removeClass('active');
  filtrosActivos = [];
});

// === FILTRADO POR GRUPO DE COLORES ===
const gruposColores = {
  G1: [
  "3713", "761", "760", "3712", "3328", "347", "353", "352",
  "351", "350", "349", "817", "3708", "3706", "3705", "3801",
  "666", "321", "304", "498", "816", "815", "814"
],
  G2: [
  "894", "893", "892", "891", "818", "957", "956", "309",
  "963", "3716", "962", "961", "3833", "3832", "3831",
  "777", "819", "3326", "899", "335", "326"
],
  G3: [
  "151", "3354", "3733", "3731", "3350", "150", "160", "3689", "3688",
  "3687", "3803", "3685", "605", "604", "603", "602", "601", "600",
  "3806", "3805", "3804", "3604", "3609", "3608", "3607", "718", "917", "915"
],
  G4: [
  "225", "224", "152", "223", "3722", "3721", "221", "778",
  "3727", "316", "3726", "315", "3802", "902", "3743", "3042",
  "3041", "3740", "3836", "3835", "3834", "154"
],
  G5: [
  "211", "210", "209", "208", "3837", "327", "153", "554", "553", "552",
  "550", "3747", "341", "156", "340", "155", "3746", "333", "157", "794",
  "793", "3807", "792", "158", "791"
],
  G6: [
  "3840", "3839", "3838", "800", "809", "799", "798", "797", "796", "820",
  "162", "827", "813", "826", "825", "824", "996", "3843", "995", "3846",
  "3845", "3844"
],
  G7: [
  "159", "160", "161", "3756", "775", "3841", "3325", "3755", "334", "322",
  "312", "803", "336", "823", "939", "3753", "3752", "932", "931", "930",
  "3750"
],
  G8: [
  "828", "3761", "519", "518", "3760", "517", "3842", "311", "747", "3766",
  "807", "3765", "3811", "598", "597", "3810", "3809", "3808", "928", "927",
  "926", "3768", "924", "3849", "3848", "3847"
],
  G9: [
  "964", "959", "958", "3812", "3851", "943", "3850", "993", "992", "3814",
  "991", "966", "564", "563", "562", "505", "3817", "3816", "163", "3815",
  "561", "3813", "503", "502", "501", "500"
],
  G10: [
  "955", "954", "913", "912", "911", "910", "909", "3818", "359", "368",
  "320", "367", "319", "890", "164", "989", "988", "987", "986", "772",
  "3348", "3347", "3346", "3345", "895"
],
  G11: [
  "704", "703", "702", "701", "731", "700", "699", "907", "906", "905",
  "904", "472", "471", "470", "469", "937", "936", "935", "934", "523",
  "3053", "3052", "3051", "524", "522", "520"
],
  G12: [
  "3364", "3363", "3362", "165", "3819", "166", "581", "580",
  "734", "733", "732", "730", "3013", "3012", "3011", "372",
  "371", "370", "834", "833", "832", "831", "830", "829"
],
  G13: [
    "613", "612", "611", "610", "3047", "3046", "3045", "167", "746", "677",
    "422", "3828", "420", "869", "728", "783", "782", "780", "676", "729",
    "680", "3829", "3822", "3821", "3820", "3852"
],
  G14: [
  "445", "307", "973", "444", "3078", "727", "726", "725", "972", "745",
  "744", "743", "742", "741", "740", "970", "947", "946", "900", "967",
  "3824", "3341", "3340", "608", "606"
],
  G15: [
  "951", "3856", "722", "721", "720", "3825", "922", "921", "920", "919",
  "918", "918", "3770", "945", "402", "3776", "301", "400", "300", "3823",
  "3855", "3854", "3853"
],
  G16: [
  "3627", "976", "3826", "975", "948", "754", "377", "758", "3778",
  "356", "3830", "355", "3777", "3779", "3859", "3858", "3857",
  "3740", "950", "3064", "407", "3772"
],
  G17: [
  "453", "452", "451", "3861", "3860", "779", "712", "739", "738", "437",
  "436", "435", "434", "433", "801", "898", "938", "3371", "543", "3864",
  "3863", "3862", "3031"
],
  G18: [
  "B5200", "BLANC", "3865", "ECRU", "822", "644", "642", "640", "3787", "3021",
  "3024", "3023", "3022", "535", "3033", "3782", "3032", "3790", "3781", "3866",
  "842", "841", "840", "839", "838"
],
  G19: [
  "3072", "648", "647", "646", "645", "844", "762", "415", "318", "414",
  "168", "169", "317", "413", "3799", "310"
],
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

document.getElementById("confirmarResta").addEventListener("click", () => {
  const codigo = document.getElementById("codigoRestar").value.trim();
  const cantidad = parseInt(document.getElementById("cantidadRestar").value.trim(), 10);

  if (!codigo || isNaN(cantidad) || cantidad < 1) {
    alert("Por favor, ingresa un código válido y una cantidad mayor a cero.");
    return;
  }

  const hilo = inventarioOriginal.find(h => h.codigo_color === codigo);
  if (!hilo) {
    alert(`❌ Hilo ${codigo} no encontrado en el inventario.`);
    return;
  }

  if (hilo.Cantidad < cantidad) {
    alert(`⚠️ No hay suficiente stock. Solo hay ${hilo.Cantidad} unidades disponibles.`);
    return;
  }

  hilo.Cantidad -= cantidad;
  localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

  alert(`✅ Se descontaron ${cantidad} unidades del hilo ${codigo}.`);

  const modal = bootstrap.Modal.getInstance(document.getElementById("modalRestarInventario"));
  if (modal) modal.hide();

  document.getElementById("form-restar-inventario").reset();
});
