// === VARIABLES GLOBALES ===
let inventarioOriginal = [];

// === CARGA DE INVENTARIO DESDE JSON O LOCALSTORAGE ===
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


// === FUNCIONALIDAD DEL MODAL PERSONALIZADO RESTAR ===
const modal = document.getElementById("miModal");
const btnAbrir = document.getElementById("abrirModal");
const btnCerrar = modal.querySelector(".cerrar");
const formRestar = document.getElementById("formRestar");

btnAbrir.addEventListener("click", () => {
  modal.style.display = "block";
});

btnCerrar.addEventListener("click", () => {
  modal.style.display = "none";
});

window.addEventListener("click", e => {
  if (e.target === modal) modal.style.display = "none";
});

formRestar.addEventListener("submit", function (e) {
  e.preventDefault();

  const codigo = document.getElementById("codigoRestar").value.trim();
  const cantidad = parseInt(document.getElementById("cantidadRestar").value.trim(), 10);

  if (!codigo || isNaN(cantidad) || cantidad < 1) {
    alert("⚠️ Por favor, ingresa un código válido y una cantidad mayor a cero.");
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

  const fila = [...document.querySelectorAll("#tabla-inventario tbody tr")]
    .find(tr => tr.children[0].textContent.trim() === codigo);
  if (fila) fila.children[3].textContent = hilo.Cantidad;

  alert(`✅ Se descontaron ${cantidad} unidades del hilo ${codigo}.`);

  formRestar.reset();
  modal.style.display = "none";
});


// === FUNCIONALIDAD DEL MODAL PERSONALIZADO AGREGAR ===
const modalAgregar = document.getElementById("miModal2");
const btnAbrirAgregar = document.getElementById("abrirModal2");
const btnCerrarAgregar = modalAgregar.querySelector(".cerrar");
const formAgregar = document.getElementById("formAgregar");

btnAbrirAgregar.addEventListener("click", () => {
  modalAgregar.style.display = "block";
});

btnCerrarAgregar.addEventListener("click", () => {
  modalAgregar.style.display = "none";
});

window.addEventListener("click", e => {
  if (e.target === modalAgregar) modalAgregar.style.display = "none";
});

formAgregar.addEventListener("submit", function (e) {
  e.preventDefault();
  
  const codigo = document.getElementById("codigoAgregar").value.trim();
  const cantidad = parseInt(document.getElementById("cantidadAgregar").value, 10);

  if (!codigo || isNaN(cantidad) || cantidad < 1) {
    alert("⚠️ Ingresa un código válido y una cantidad mayor a cero.");
    return;
  }

  const hilo = inventarioOriginal.find(item => item.codigo_color === codigo);

  if (hilo) {
    hilo.Cantidad += cantidad;
    localStorage.setItem("inventarioActual", JSON.stringify(inventarioOriginal));

    const fila = [...document.querySelectorAll("#tabla-inventario tbody tr")]
      .find(tr => tr.children[0].textContent.trim() === codigo);
    if (fila) fila.children[3].textContent = hilo.Cantidad;

    alert(`✅ Se agregaron ${cantidad} unidades al hilo ${codigo}. Nuevo stock: ${hilo.Cantidad}`);
  } else {
    alert("❌ Código no encontrado en el inventario.");
  }

  formAgregar.reset();
  modalAgregar.style.display = "none";
});
