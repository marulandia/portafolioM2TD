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
    <td class="text-center">${codigo}</td>
    <td class="text-center">${cantidad}</td>
    <td class="d-flex justify-content-center align-items-center">
    <button class="btn btn-outline-ghost btn-sm eliminar-fila">✖</button>
  </td>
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
document.addEventListener("click", async (e) => {
  if (e.target && e.target.id === "verificarInventario") {
    // Limpia resultados previos
    document.getElementById("stockSuficiente").innerHTML = "";
    document.getElementById("stockInsuficiente").innerHTML = "";
    document.getElementById("sinStock").innerHTML = "";

    try {
      const res = await fetch("inventario_hilos_dmc.json");
      const inventario = await res.json();

      // 🔍 Selecciona SOLO las filas del patrón activo
      const filas = document.querySelectorAll(".carousel-item.active .tabla-patrones tbody tr");

      let yaVerificados = new Set();  // Evitar duplicados en filas

      filas.forEach(fila => {
        const codigo = fila.children[0].textContent.trim();
        const solicitado = parseInt(fila.children[1].textContent.trim(), 10);

        if (yaVerificados.has(codigo)) return; // No repite resultados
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


// Guardar hilos adicionados a mano
document.getElementById("guardar-patron").addEventListener("click", function () {
  const filas = document.querySelectorAll(".tabla-patrones tbody tr");
  const datos = [];

  filas.forEach(fila => {
    const codigo = fila.children[0].textContent.trim();
    const cantidad = fila.children[1].textContent.trim();
    datos.push({ codigo, cantidad });
  });

  localStorage.setItem("patronGuardado", JSON.stringify(datos));
  alert("✅ Lista de hilos guardada.");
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

window.addEventListener("DOMContentLoaded", function () {
  const guardado = localStorage.getItem("patronGuardado");
  if (guardado) {
    const datos = JSON.parse(guardado);
    const tbody = document.querySelector(".tabla-patrones tbody");

    // Recorre los guardados y los añade solo si no existen
    datos.forEach(item => {
      const yaExiste = Array.from(tbody.children).some(tr => tr.children[0]?.textContent.trim() === item.codigo);
      if (!yaExiste) {
        const fila = document.createElement("tr");
        fila.innerHTML = `
          <td class="text-center">${item.codigo}</td>
          <td class="text-center">${item.cantidad}</td>
          <td class="d-flex justify-content-center align-items-center">
            <button class="btn btn-outline-ghost btn-sm eliminar-fila">❌</button>
          </td>`;
        tbody.appendChild(fila);
      }
    });
  }
});

