// === VARIABLES GLOBALES ===
let inventarioOriginal = [];
let revisiones = [];
const PRECIO_POR_HILO = 960;

// === CARGA DE INVENTARIO ===
fetch('inventario_hilos_dmc.json')
  .then(response => response.json())
  .then(data => {
    inventarioOriginal = data;
    const tbody = document.querySelector('#tabla-inventario tbody');

    data.forEach(hilo => {
      const row = document.createElement('tr');
      row.setAttribute('data-codigo', hilo.codigo_color); // AÑADIDO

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

const imagenes = [
  "imagenes/hilo1.jpeg",
  "imagenes/hilo2.jpeg",
  "imagenes/hilo3.jpeg",
  "imagenes/hilo4.jpeg"
];

let indexActual = 0;

$(document).ready(function () {
  $(".miniatura").click(function () {
    indexActual = parseInt($(this).attr("data-index"));
    mostrarImagen(indexActual);
    $("#modalGaleria").fadeIn();
  });

  $("#siguiente").click(function () {
    indexActual = (indexActual + 1) % imagenes.length;
    mostrarImagen(indexActual);
  });

  $("#anterior").click(function () {
    indexActual = (indexActual - 1 + imagenes.length) % imagenes.length;
    mostrarImagen(indexActual);
  });

  $(".cerrar").click(function () {
    $("#modalGaleria").fadeOut();
  });

  $(window).click(function (e) {
    if ($(e.target).is("#modalGaleria")) {
      $("#modalGaleria").fadeOut();
    }
  });

  function mostrarImagen(index) {
    $("#imagenGrande").attr("src", imagenes[index]);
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

function actualizarResumenYCosto() {
  const tablaCheck = document.getElementById("tablaCheck");
  const tablaCross = document.getElementById("tablaCross");
  tablaCheck.innerHTML = "";
  tablaCross.innerHTML = "";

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

      limpiarResumenDeCodigo(codigoFila);

      if (resultado === "✔") {
        nuevaFila.innerHTML = `
          <td>${codigoFila}</td>
          <td style="color: green;">✔</td>
        `;
        tablaCheck.appendChild(nuevaFila);
      } else if (resultado === "❌") {
        nuevaFila.innerHTML = `
          <td>${codigoFila}</td>
          <td>${revisado.cantidad}</td>
          <td>${disponible}</td>
          <td>${faltante.toFixed(2)}</td>
          <td style="color:red;">❌</td>
        `;
        tablaCross.appendChild(nuevaFila);
      }
    }
  });

  const costoTotal = totalSolicitado * PRECIO_POR_HILO;
  const costoFaltante = totalFaltante * PRECIO_POR_HILO;

  document.getElementById("costoTotal").textContent = `$${costoTotal.toLocaleString()}`;
  document.getElementById("costoFaltante").textContent = `$${costoFaltante.toLocaleString()}`;
  document.getElementById("resumen").style.display = "block";
}

// === REGISTRAR Y ACTUALIZAR ===
document.getElementById("btnRegistrar").addEventListener("click", function () {
  const { codigo, cantidad } = obtenerDatosFormulario();
  const filas = document.querySelectorAll("#tabla-inventario tbody tr");
  let encontrado = false;

  // Elimina cualquier revisión previa para este código
  revisiones = revisiones.filter(r => r.codigo !== codigo);

  filas.forEach(fila => {
    const codigoFila = fila.children[0].textContent.trim().toLowerCase();
    const cantidadDisponible = parseFloat(fila.children[3].textContent);
    const resultadoCelda = fila.children[4];

    if (codigoFila === codigo) {
      encontrado = true;

      revisiones.push({ codigo: codigoFila, cantidad });

      if (cantidad <= cantidadDisponible) {
        resultadoCelda.textContent = "✔";
        resultadoCelda.style.color = "green";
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

  // Agrega miniatura si no existe aún
function mostrarMiniaturaHilo(codigo) {
  const ruta = `./imagenes/${codigo}.jpeg`;

  // Verificamos si ya existe la imagen (evita duplicados)
  if ($(`#preview-hilos img[data-codigo="${codigo}"]`).length === 0) {
    const div = $(`
      <div class="preview-group" data-codigo="${codigo}">
        <img src="${ruta}" alt="Hilo ${codigo}" data-codigo="${codigo}">
        <span>${codigo}</span>
      </div>
    `);

    // Insertar en orden (menor a mayor)
    const contenedor = $('#preview-hilos');
    let insertado = false;

    contenedor.children('.preview-group').each(function () {
      const actual = parseInt($(this).attr('data-codigo'), 10);
      if (codigo < actual) {
        $(this).before(div);
        insertado = true;
        return false; // salir del each
      }
    });

    // Si no se insertó, lo agregamos al final
    if (!insertado) {
      contenedor.append(div);
    }
  }
}

});

// === EXPORTAR RESULTADOS A JSON ===
document.getElementById("btnExportar").addEventListener("click", function () {
  const datos = {
    con_stock: [],
    sin_stock: []
  };

  document.querySelectorAll("#tablaCheck tr").forEach(fila => {
    const celdas = fila.querySelectorAll("td");
    if (celdas.length) {
      datos.con_stock.push({
        codigo: celdas[0].textContent.trim(),
        resultado: celdas[1]?.textContent.trim() || "✔"
      });
    }
  });

  document.querySelectorAll("#tablaCross tr").forEach(fila => {
    const celdas = fila.querySelectorAll("td");
    if (celdas.length >= 5) {
      datos.sin_stock.push({
        codigo: celdas[0].textContent.trim(),
        solicitado: parseFloat(celdas[1].textContent.trim()),
        disponible: parseFloat(celdas[2].textContent.trim()),
        faltante: parseFloat(celdas[3].textContent.trim()),
        resultado: celdas[4].textContent.trim()
      });
    }
  });

  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resultados_inventario.json";
  a.click();
  URL.revokeObjectURL(url);
});


document.getElementById("btnReestablecer").addEventListener("click", function () {
  // Limpiar revisiones
  revisiones = [];

  // Limpiar celdas de resultado en la tabla de inventario
  const filasInventario = document.querySelectorAll("#tabla-inventario tbody tr");
  filasInventario.forEach(fila => {
    const celdaResultado = fila.querySelector(".resultado");
    celdaResultado.textContent = "";
    celdaResultado.style.color = "";
  });

  // Limpiar resumen de resultados
  document.getElementById("tablaCheck").innerHTML = "";
  document.getElementById("tablaCross").innerHTML = "";

  // Limpiar costos
  document.getElementById("costoTotal").textContent = "-";
  document.getElementById("costoFaltante").textContent = "-";

  // Limpiar campos del formulario
  document.getElementById("codigo").value = "";
  document.getElementById("cantidad").value = "";

    // Borra las miniaturas
  document.getElementById("preview-hilos").innerHTML = "";

  // Opcional: mensaje
  alert("Inventario y resultados reestablecidos.");
});


let images = $(".miniatura"); //Lista de todas las imágenes
let currentIndex = 0;

$(".miniatura").click(function(){
    let src_imagen = $(this).attr("src");
    $(".image-modal").attr("src", src_imagen);
    $(".modal").fadeIn();

    //let index = $(this).attr("data-index");
    currentIndex = $(this).attr("data-index");
});

$(".close").click(function(){
    $(".modal").fadeOut();
});

$("#prev").click(function(){
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    let src_imagen = $(images[currentIndex]).attr("src");
    $(".image-modal").attr("src", src_imagen);
});

$("#next").click(function(){
    currentIndex = (currentIndex + 1 + images.length) % images.length;
    let src_imagen = $(images[currentIndex]).attr("src");
    $('.image-modal').attr("src", src_imagen);
});

const gruposColores = {
  G1: ["B5200", "Blanc", "3865"],
  G2: ["Ecru", "822", "3033", "842", "841", "840", "839", "838", "3021", "3790", "3782", "3866", "543", "3864", "3863", "152", "225", "224", "223", "3727", "3726", "316", "315", "3803", "3041", "3042", "3743", "3740", "3836", "3835", "3834", "154"],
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

function obtenerGrupoColor(codigo) {
  for (const grupo in gruposColores) {
    if (gruposColores[grupo].includes(codigo)) {
      return grupo; // devuelve "azul", "rojo", etc.
    }
  }
  return "sin-grupo"; // si no pertenece a ningún grupo
}

$('#filtros button').on('click', function () {
  const grupo = $(this).data('grupo');

  if (grupo === 'todos') {
    $('#tabla-inventario tbody tr').show();
  } else {
    const codigos = gruposColores[grupo] || [];

    $('#tabla-inventario tbody tr').each(function () {
      const codigoFila = $(this).data('codigo')?.toString().toLowerCase();
      const pertenece = codigos.includes(codigoFila);
      $(this).toggle(pertenece);
    });
  }
});

let filtrosActivos = [];

$(document).ready(function () {
  $('.btn-filtro').click(function () {
    const grupo = $(this).data('grupo');

    // Alternar clase activa
    $(this).toggleClass('active');

    if (filtrosActivos.includes(grupo)) {
      filtrosActivos = filtrosActivos.filter(g => g !== grupo);
    } else {
      filtrosActivos.push(grupo);
    }

    console.log(filtrosActivos)
    aplicarFiltros();
    
  });
  $('#mostrar-todos').click(function () {
    $('.btn-filtro').removeClass('active');
    filtrosActivos = [];

  })


  function aplicarFiltros() {
    const codigosPermitidos = new Set();

    filtrosActivos.forEach(grupo => {
      gruposColores[grupo]?.forEach(codigo => codigosPermitidos.add(codigo));
    });

    $('#tabla-inventario tbody tr').each(function () {
      const codigoFila = $(this).find('td:first').text().trim();
      if (filtrosActivos.length === 0 || codigosPermitidos.has(codigoFila)) {
        $(this).show();
      } else {
        $(this).hide();
      }
    });
    console.log(filtrosActivos)
  }
});

