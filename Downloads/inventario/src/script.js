// Variable global para el inventario original
let inventarioOriginal = [];

// ✅ Cargar inventario al inicio
fetch('inventario_hilos_dmc.json')
  .then(res => res.json())
  .then(data => inventarioOriginal = data);

// ✅ Mostrar / ocultar formulario
document.getElementById("agregarHilo").addEventListener("click", function () {
  const codigo = document.getElementById("nuevoCodigo").value.trim();
  const cantidad = document.getElementById("nuevaCantidad").value.trim();

  if (!codigo || !cantidad || isNaN(cantidad) || Number(cantidad) < 1) {
    alert("Por favor ingresa un código y una cantidad válida (mínimo 1).");
    return;
  }

  // Selecciona la tabla correcta
  const tabla = document.querySelector(".tabla-patrones tbody");

  // Crea fila con botón eliminar
  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${codigo}</td>
    <td>${cantidad}</td>
    <td><button class="btn btn-outline-danger btn-sm eliminar-fila">✖</button></td>
  `;
  tabla.appendChild(fila);

  // Limpia inputs
  document.getElementById("nuevoCodigo").value = "";
  document.getElementById("nuevaCantidad").value = "";

  // Cierra modal si existe (opcional)
  const modal = bootstrap.Modal.getInstance(document.getElementById("modalFormulario"));
  if (modal) modal.hide();
});

// ✅ Delegado global para eliminar cualquier fila
document.addEventListener("click", function (e) {
  if (e.target && e.target.classList.contains("eliminar-fila")) {
    const fila = e.target.closest("tr");
    if (fila) fila.remove();
  }
});

// ✅ Verificar disponibilidad de hilos
document.getElementById("verificarInventario").addEventListener("click", async () => {
  const resultadoDiv = document.getElementById("resultadoInventario");
  resultadoDiv.innerHTML = "Cargando...";

  try {
    const res = await fetch("inventario_hilos_dmc.json");
    const inventario = await res.json();

    const filas = document.querySelectorAll(".tabla-patrones tbody tr");

    let disponiblesHTML = "";
    let noDisponiblesHTML = "";

    filas.forEach(fila => {
      const codigo = fila.children[0].textContent.trim();
      const requerido = parseInt(fila.children[1].textContent.trim(), 10);
      const encontrado = inventario.find(h => h.codigo_color === codigo);

      if (encontrado) {
        const disponible = parseInt(encontrado.Cantidad, 10);
        if (disponible >= requerido) {
          disponiblesHTML += `<p class="text-success"> Hilo ${codigo}: OK (${disponible} disponibles)</p>`;
        } else {
          noDisponiblesHTML += `<p class="text-warning"> Hilo ${codigo}: Solo ${disponible} disponibles, faltan ${requerido - disponible}</p>`;
        }
      } else {
        noDisponiblesHTML += `<p class="text-danger">❌ Hilo ${codigo}: No encontrado en inventario</p>`;
      }
    });

    resultadoDiv.innerHTML = `
      <div class="row">
        <div class="col-md-6">
          <h5>✅ Con stock suficiente</h5>
          ${disponiblesHTML || "<p class='text-muted'>Ninguno</p>"}
        </div>
        <div class="col-md-6">
          <h5>⚠️ Con problemas de stock</h5>
          ${noDisponiblesHTML || "<p class='text-muted'>Ninguno</p>"}
        </div>
      </div>
    `;
  } catch (error) {
    resultadoDiv.innerHTML = `<p class="text-danger">Error al cargar el inventario.</p>`;
    console.error(error);
  }
});

// ✅ Confirmar uso de hilos y restar del inventario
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
