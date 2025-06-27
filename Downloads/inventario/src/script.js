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

  const tabla = document.querySelector(".carousel-item.active .tabla-patrones tbody");
  const hilo = inventarioOriginal.find(h => h.codigo_color === codigo);
  const colorHex = hilo ? hilo.color : "#ffffff";

  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td class="text-center">${codigo}</td>
    <td class="text-center">
      <span class="d-inline-block rounded-circle" style="width:20px; height:20px; background-color:${colorHex}; border: 1px solid #ccc;"></span>
    </td>
    <td class="text-center">${cantidad}</td>
    <td class="d-flex justify-content-center align-items-center">
      <button class="btn btn-outline-ghost btn-sm eliminar-fila">✖</button>
    </td>
  `;
  tabla.appendChild(fila);

  document.getElementById("nuevoCodigo").value = "";
  document.getElementById("nuevaCantidad").value = "";

  const modal = bootstrap.Modal.getInstance(document.getElementById("modalFormulario"));
  if (modal) modal.hide();
});

// ✅ Eliminar fila
document.addEventListener("click", function (e) {
  if (e.target && e.target.classList.contains("eliminar-fila")) {
    const fila = e.target.closest("tr");
    if (fila) fila.remove();
  }
});

// ✅ Verificar inventario del patrón activo
document.addEventListener("click", async (e) => {
  if (e.target && e.target.id === "verificarInventario") {
    document.getElementById("stockSuficiente").innerHTML = "";
    document.getElementById("stockInsuficiente").innerHTML = "";
    document.getElementById("sinStock").innerHTML = "";

    try {
      const res = await fetch("inventario_hilos_dmc.json");
      const inventario = await res.json();

      const filas = document.querySelectorAll(".carousel-item.active .tabla-patrones tbody tr");
      let yaVerificados = new Set();

      filas.forEach(fila => {
        const codigo = fila.children[0].textContent.trim();
        const solicitado = parseInt(fila.children[2].textContent.trim(), 10); // columna 2 es cantidad

        if (yaVerificados.has(codigo)) return;
        yaVerificados.add(codigo);

        const encontrado = inventario.find(h => h.codigo_color === codigo);

        if (encontrado) {
          const disponible = parseInt(encontrado.Cantidad, 10);
          const faltante = solicitado - disponible;

          if (disponible >= solicitado) {
            document.getElementById("stockSuficiente").innerHTML += 
              `<p class="text-success">Hilo ${codigo}: ${disponible} disponibles</p>`;
          } else if (disponible > 0) {
            document.getElementById("stockInsuficiente").innerHTML += 
              `<p class="text-warning">Hilo ${codigo}: ${disponible} disponibles, faltan ${faltante}</p>`;
          } else {
            document.getElementById("sinStock").innerHTML += 
              `<p class="text-danger">Hilo ${codigo}: Sin stock disponible</p>`;
          }
        } else {
          document.getElementById("sinStock").innerHTML += 
            `<p class="text-danger">Hilo ${codigo}: No encontrado en inventario</p>`;
        }
      });

    } catch (error) {
      document.getElementById("resultadoInventario").innerHTML = "Error al cargar el inventario.";
      console.error(error);
    }
  }
});

// ✅ Guardar patrón en localStorage
document.getElementById("guardar-patron").addEventListener("click", function () {
  const filas = document.querySelectorAll(".carousel-item.active .tabla-patrones tbody tr");
  const datos = [];

  filas.forEach(fila => {
    const codigo = fila.children[0].textContent.trim();
    const cantidad = fila.children[2].textContent.trim(); // columna 2 es cantidad
    datos.push({ codigo, cantidad });
  });

  const activeIndex = [...document.querySelectorAll('.carousel-item')].findIndex(item => item.classList.contains('active'));
  localStorage.setItem(`patronGuardado_${activeIndex}`, JSON.stringify(datos));
  alert("✅ Lista de hilos guardada.");
});

// ✅ Confirmar uso de hilos y restar del inventario original
document.getElementById("confirmar-hilos").addEventListener("click", function () {
  const filas = document.querySelectorAll(".carousel-item.active .tabla-patrones tbody tr");
  let errores = [];

  filas.forEach(fila => {
    const codigo = fila.children[0].textContent.trim();
    const cantidad = parseInt(fila.children[2].textContent.trim(), 10);

    const hilo = inventarioOriginal.find(h => h.codigo_color === codigo);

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

// ✅ Cargar desde localStorage al inicio
window.addEventListener("DOMContentLoaded", function () {
  const carouseles = document.querySelectorAll(".carousel-item");

  carouseles.forEach((item, index) => {
    const guardado = localStorage.getItem(`patronGuardado_${index}`);
    if (guardado) {
      const datos = JSON.parse(guardado);
      const tbody = item.querySelector(".tabla-patrones tbody");

      datos.forEach(hilo => {
        const yaExiste = Array.from(tbody.children).some(tr => tr.children[0]?.textContent.trim() === hilo.codigo);
        if (!yaExiste) {
          const colorHex = inventarioOriginal.find(h => h.codigo_color === hilo.codigo)?.color || "#ffffff";
          const fila = document.createElement("tr");
          fila.innerHTML = `
            <td class="text-center">${hilo.codigo}</td>
            <td class="text-center">
              <span class="d-inline-block rounded-circle" style="width:20px; height:20px; background-color:${colorHex}; border: 1px solid #ccc;"></span>
            </td>
            <td class="text-center">${hilo.cantidad}</td>
            <td class="d-flex justify-content-center align-items-center">
              <button class="btn btn-outline-ghost btn-sm eliminar-fila">✖</button>
            </td>`;
          tbody.appendChild(fila);
        }
      });
    }
  });
});
