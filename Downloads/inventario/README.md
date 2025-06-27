# Gestor de Inventario de Hilos DMC

Aplicación web interactiva para la gestión visual de inventario de hilos DMC. Permite ingresar códigos de color, comparar cantidades solicitadas con el stock disponible, visualizar los colores reales, aplicar filtros por grupos cromáticos y exportar los resultados en formato JSON.

---

## Funcionalidades principales

* Carga dinámica de inventario desde un archivo JSON (`inventario_hilos_dmc.json`).
* Visualización de cada hilo con su código, descripción, color real y cantidad disponible.
* Formulario para ingresar solicitudes de hilos y verificar disponibilidad.
* Indicadores visuales de stock suficiente (✔) o insuficiente (❌).
* Tablas resumen:
  * Hilos con stock suficiente
  * Hilos con stock insuficiente
  * Hilos sin stock

* Cálculo automático del costo total y del faltante, basado en precio fijo por hilo.
* Visualización de miniaturas de hilos según los códigos ingresados.
* Exportación de resultados a archivo JSON descargable.
* Botón de reinicio para limpiar datos y volver al estado inicial.
* Filtros por grupos de colores (G1 a G20) basados en gamas DMC.
* Galería de imágenes con modal y navegación entre fotos.

---

## Tecnologías utilizadas

* HTML5 y CSS3 (con Bootstrap 5)
* JavaScript moderno (ES6+)
* jQuery
* JSON como fuente de datos
* File API y Blob para exportación de archivos
* Modal personalizado y manipulación del DOM

---

## Estructura del proyecto

```
/
├── index.html
├── style.css
├── script.js
├── src/
│   └── inventario_hilos_dmc.json
├── imagenes/
│   └── hilo1.jpeg, hilo2.jpeg, ...
```

---

## Caso de uso

Esta herramienta es útil para:

* Talleres de bordado, mercerías o usuarios que gestionan su inventario de hilos.
