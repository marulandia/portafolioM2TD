document.getElementById("agregarHilo").addEventListener("click", function () {
  const codigo = document.getElementById("nuevoCodigo").value.trim();
  const cantidad = document.getElementById("nuevaCantidad").value.trim();

  if (!codigo || !cantidad || isNaN(cantidad) || Number(cantidad) < 1) {
    alert("Por favor ingresa un código y una cantidad válida (mínimo 1).");
    return;
  }

  // ✅ Selecciona la tabla por clase correcta
  const tabla = document.querySelector(".tabla-patrones tbody");

  // ✅ Crea fila con botón eliminar visible
  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${codigo}</td>
    <td>${cantidad}</td>
    <td><button class="btn btn-danger btn-sm eliminar-fila">✖</button></td>
  `;
  tabla.appendChild(fila);

  // Limpia inputs
  document.getElementById("nuevoCodigo").value = "";
  document.getElementById("nuevaCantidad").value = "";

  // Cierra modal (si usas uno)
  const modal = bootstrap.Modal.getInstance(document.getElementById("modalFormulario"));
  if (modal) modal.hide();
});

// ✅ Delegado global para eliminar fila
document.addEventListener("click", function (e) {
  if (e.target && e.target.classList.contains("eliminar-fila")) {
    const fila = e.target.closest("tr");
    if (fila) fila.remove();
  }
});


document.getElementById("verificarInventario").addEventListener("click", async () => {
  const resultadoDiv = document.getElementById("resultadoInventario");
  resultadoDiv.innerHTML = "Cargando...";

  try {
    // Cargar inventario desde JSON
    const res = await fetch("inventario_hilos_dmc.json");
    const inventario = await res.json();

    // Leer la tabla de patrones
    const filas = document.querySelectorAll(".tabla-patrones tbody tr");
    let resumen = "";

    filas.forEach(fila => {
      const codigo = fila.children[0].textContent.trim();
      const requerido = parseInt(fila.children[1].textContent.trim(), 10);

      // Buscar si existe el hilo en el inventario
      const encontrado = inventario.find(h => h.codigo_color === codigo);

      if (encontrado) {
        const disponible = parseInt(encontrado.Cantidad, 10);
        if (disponible >= requerido) {
          resumen += `<p>✅ Hilo ${codigo}: OK (${disponible} disponibles)</p>`;
        } else {
          resumen += `<p>⚠️ Hilo ${codigo}: Solo ${disponible} disponibles, faltan ${requerido - disponible}</p>`;
        }
      } else {
        resumen += `<p>❌ Hilo ${codigo}: No encontrado en inventario</p>`;
      }
    });

    resultadoDiv.innerHTML = resumen;
  } catch (error) {
    resultadoDiv.innerHTML = "Error al cargar el inventario.";
    console.error(error);
  }
});

// Asume que inventario_hilos_dmc_con_colores.json ya fue cargado como inventarioOriginal
let inventarioOriginal = [];

fetch('inventario_hilos_dmc.json')
  .then(res => res.json())
  .then(data => inventarioOriginal = data);

// Evento: Confirmar hilos del patrón
document.getElementById("confirmar-hilos").addEventListener("click", function () {
  const filas = document.querySelectorAll(".tabla-patrones tbody tr");
  let errores = [];

  filas.forEach(fila => {
    const codigo = fila.children[0].textContent.trim();
    const cantidad = parseInt(fila.children[1].textContent.trim());

    const hilo = inventarioOriginal.find(h => h.codigo_color.toString() === codigo);

    if (hilo) {
      if (hilo.Cantidad >= cantidad) {
        hilo.Cantidad -= cantidad;
      } else {
        errores.push(`No hay suficiente stock para el hilo ${codigo}`);
      }
    } else {
      errores.push(`El hilo ${codigo} no se encuentra en el inventario.`);
    }
  });

  if (errores.length > 0) {
    alert("Errores:\n" + errores.join("\n"));
  } else {
    alert("✅ Hilos confirmados y descontados del inventario.");
  }

  console.log("Inventario actualizado:", inventarioOriginal);
});
