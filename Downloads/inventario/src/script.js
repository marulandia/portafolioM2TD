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
