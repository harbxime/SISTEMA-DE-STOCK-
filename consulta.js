// Cargar productos desde localStorage (sincronizado con stock.js)
function cargarProductos() {
  const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
  
  // Convertir productos de stock a formato de consulta
  return productosStock.map(producto => ({
    codigo: producto.codigo,
    descripcion: producto.descripcion,
    precio: producto.precio,
    imagen: producto.imagen || "https://via.placeholder.com/150x200/667eea/ffffff?text=Producto"
  }));
}

// Funciones para el historial de búsquedas
function agregarAlHistorial(termino, tipoBusqueda, tipoFiltro, resultados) {
  const historial = JSON.parse(localStorage.getItem('historialBusquedas')) || [];
  
  const nuevaBusqueda = {
    termino: termino,
    tipoBusqueda: tipoBusqueda,
    tipoFiltro: tipoFiltro,
    fecha: new Date().toLocaleDateString('es-AR'),
    hora: new Date().toLocaleTimeString('es-AR', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    }),
    timestamp: Date.now(),
    cantidadResultados: resultados.length,
    primerProducto: resultados.length > 0 ? {
      nombre: resultados[0].descripcion,
      precio: resultados[0].precio,
      codigo: resultados[0].codigo
    } : null
  };
  
  // Evitar duplicados consecutivos
  if (historial.length > 0) {
    const ultimaBusqueda = historial[historial.length - 1];
    if (ultimaBusqueda.termino === termino && 
        ultimaBusqueda.tipoBusqueda === tipoBusqueda && 
        ultimaBusqueda.tipoFiltro === tipoFiltro) {
      return; // No agregar si es idéntica a la anterior
    }
  }
  
  historial.unshift(nuevaBusqueda);
  
  // Limitar a 20 búsquedas
  if (historial.length > 20) {
    historial.pop();
  }
  
  localStorage.setItem('historialBusquedas', JSON.stringify(historial));
  mostrarHistorial();
}

function mostrarHistorial() {
  const historial = JSON.parse(localStorage.getItem('historialBusquedas')) || [];
  const historialLista = document.getElementById('historialLista');
  
  if (historial.length === 0) {
    historialLista.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">No hay búsquedas recientes</p>';
    return;
  }
  
  historialLista.innerHTML = '';
  
  historial.forEach(busqueda => {
    const item = document.createElement('div');
    item.className = 'item-historial';
    item.onclick = () => ejecutarBusquedaDesdeHistorial(busqueda);
    
    const tipoTexto = busqueda.tipoBusqueda === 'codigo' ? 'Código' : 'Descripción';
    const filtroTexto = busqueda.tipoFiltro === 'comienza' ? 'Comienza' : 'Contiene';
    
    let contenidoHTML = `
      <div class="historial-info">
        <div class="termino-busqueda">
          <i class="fas fa-search"></i>
          <strong>${busqueda.termino}</strong>
        </div>
        <div class="detalles-busqueda">
          <span class="tipo-busqueda">${tipoTexto} - ${filtroTexto}</span>
          <span class="fecha-hora">${busqueda.fecha} ${busqueda.hora}</span>
        </div>
    `;
    
    if (busqueda.primerProducto) {
      contenidoHTML += `
        <div class="producto-encontrado">
          <div class="producto-info">
            <span class="producto-nombre">${busqueda.primerProducto.nombre}</span>
            <span class="producto-precio">$${busqueda.primerProducto.precio.toFixed(2)}</span>
          </div>
          <div class="producto-codigo">Código: ${busqueda.primerProducto.codigo}</div>
        </div>
      `;
    }
    
    contenidoHTML += `
        <div class="resultados-count">
          <i class="fas fa-list"></i>
          ${busqueda.cantidadResultados} resultado${busqueda.cantidadResultados !== 1 ? 's' : ''}
        </div>
      </div>
    `;
    
    item.innerHTML = contenidoHTML;
    historialLista.appendChild(item);
  });
}

function ejecutarBusquedaDesdeHistorial(busqueda) {
  // Establecer los valores en el formulario
  document.querySelector(`input[name="tipoBusqueda"][value="${busqueda.tipoBusqueda}"]`).checked = true;
  document.querySelector(`input[name="tipoFiltro"][value="${busqueda.tipoFiltro}"]`).checked = true;
  document.getElementById('terminoBusqueda').value = busqueda.termino;
  
  // Ejecutar la búsqueda
  buscarProductos();
}

function limpiarHistorial() {
  if (confirm('¿Está seguro de que desea limpiar todo el historial de búsquedas?')) {
    localStorage.removeItem('historialBusquedas');
    mostrarHistorial();
  }
}

// Base de datos de productos por defecto (solo si no hay productos en stock)
const productosDefault = [
  {
    codigo: "34",
    descripcion: "COCACOLA-FANTA-SPRITE-POMELO 237",
    precio: 6.50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000232",
    descripcion: "COCA-COLA LATA 354ML",
    precio: 1.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000430",
    descripcion: "COCA-COLA 1,5L",
    precio: 18.50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000782",
    descripcion: "COCA-COLA 500ML",
    precio: 9.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000997",
    descripcion: "COCA-COLA 2,25L",
    precio: 23.50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895001451",
    descripcion: "COCA-COLA LIGHT 1,5L",
    precio: 18.50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895001482",
    descripcion: "COCA LIGTH X 500",
    precio: 1650.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895006418",
    descripcion: "COCA-COLA 3L",
    precio: 28.50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  }
];

// Obtener productos (prioridad: localStorage, luego default)
let productos = cargarProductos();
if (productos.length === 0) {
  productos = productosDefault;
}

let productoSeleccionado = null;

// Actualizar fecha y hora
function actualizarFechaHora() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR');
  document.getElementById('fecha-hora').textContent = `${fecha} ${hora}`;
}

// Recargar productos desde localStorage
function recargarProductos() {
  productos = cargarProductos();
  if (productos.length === 0) {
    productos = productosDefault;
  }
}

// Buscar productos según los criterios
function buscarProductos() {
  // Recargar productos para obtener los más recientes
  recargarProductos();
  
  const termino = document.getElementById('terminoBusqueda').value.trim().toLowerCase();
  const tipoBusqueda = document.querySelector('input[name="tipoBusqueda"]:checked').value;
  const tipoFiltro = document.querySelector('input[name="tipoFiltro"]:checked').value;
  
  if (!termino) {
    alert('Por favor ingrese un término de búsqueda');
    return;
  }

  let resultados = [];
  
  productos.forEach(producto => {
    let campoBusqueda = '';
    if (tipoBusqueda === 'codigo') {
      campoBusqueda = producto.codigo.toLowerCase();
    } else {
      campoBusqueda = producto.descripcion.toLowerCase();
    }

    let coincide = false;
    if (tipoFiltro === 'comienza') {
      coincide = campoBusqueda.startsWith(termino);
    } else {
      coincide = campoBusqueda.includes(termino);
    }

    if (coincide) {
      resultados.push(producto);
    }
  });

  mostrarResultados(resultados);
  
  // Agregar búsqueda al historial
  agregarAlHistorial(termino, tipoBusqueda, tipoFiltro, resultados);
}

// Mostrar resultados en la tabla
function mostrarResultados(resultados) {
  const tabla = document.getElementById('tablaResultados');
  tabla.innerHTML = '';

  if (resultados.length === 0) {
    tabla.innerHTML = '<tr><td colspan="3" class="no-resultados">No se encontraron productos</td></tr>';
    return;
  }

  resultados.forEach(producto => {
    const fila = document.createElement('tr');
    fila.onclick = () => seleccionarProducto(producto);
    fila.innerHTML = `
      <td>${producto.codigo}</td>
      <td>${producto.descripcion}</td>
      <td>$${producto.precio.toFixed(2)}</td>
    `;
    tabla.appendChild(fila);
  });
}

// Seleccionar un producto
function seleccionarProducto(producto) {
  productoSeleccionado = producto;
  
  // Resaltar fila seleccionada
  const filas = document.querySelectorAll('#tablaResultados tr');
  filas.forEach(fila => fila.classList.remove('seleccionado'));
  event.target.closest('tr').classList.add('seleccionado');
  
  // Actualizar panel de producto
  document.getElementById('nombreProducto').textContent = producto.descripcion;
  document.getElementById('precioProducto').textContent = `$${producto.precio.toFixed(2)}`;
  
  const imagenProducto = document.getElementById('imagenProducto');
  
  // Limpiar eventos previos
  imagenProducto.onerror = null;
  imagenProducto.onload = null;
  
  // Configurar manejo de errores
  imagenProducto.onerror = function() {
    console.log("Error cargando imagen:", producto.imagen);
    this.src = "https://via.placeholder.com/150x200/667eea/ffffff?text=Producto";
    this.style.display = "block";
  };
  
  // Configurar manejo de carga exitosa
  imagenProducto.onload = function() {
    console.log("Imagen cargada correctamente:", producto.imagen);
    this.style.display = "block";
  };
  
  // Intentar cargar la imagen
  if (producto.imagen && producto.imagen.trim() !== "") {
    imagenProducto.src = producto.imagen;
    imagenProducto.style.display = "block";
  } else {
    imagenProducto.src = "https://via.placeholder.com/150x200/667eea/ffffff?text=Producto";
    imagenProducto.style.display = "block";
  }
}

// Terminar consulta
function terminarConsulta() {
  if (confirm('¿Desea terminar la consulta?')) {
    window.location.href = 'menu.html';
  }
}

// Vender producto seleccionado
function venderProducto() {
  if (!productoSeleccionado) {
    alert('Por favor seleccione un producto primero');
    return;
  }
  
  // Guardar producto en localStorage para la página de ventas
  localStorage.setItem('productoParaVender', JSON.stringify(productoSeleccionado));
  window.location.href = 'ventas.html';
}

// Volver al menú
function volverMenu() {
  window.location.href = 'menu.html';
}

// Permitir búsqueda con Enter
document.getElementById('terminoBusqueda').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    buscarProductos();
  }
});

// Inicializar
actualizarFechaHora();
setInterval(actualizarFechaHora, 1000);
mostrarHistorial(); // Mostrar historial al cargar la página
