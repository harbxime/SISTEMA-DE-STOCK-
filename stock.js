// Cargar productos desde localStorage o usar datos por defecto
let productos = JSON.parse(localStorage.getItem("productos")) || [
  {
    codigo: "7790895001482",
    descripcion: "COCA LIGTH X 500",
    precio: 1650.00,
    stock: 50,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895001451",
    descripcion: "COCA-COLA LIGHT 1,5L",
    precio: 1850.00,
    stock: 30,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000997",
    descripcion: "COCA COLA 2,25L",
    precio: 2390.00,
    stock: 25,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "6666",
    descripcion: "ZANELA 110cc",
    precio: 800000.00,
    stock: 5,
    imagen: "https://i.imgur.com/JVxKZLN.png"
  },
  {
    codigo: "5555",
    descripcion: "ZANELA 50cc",
    precio: 600000.00,
    stock: 8,
    imagen: "https://i.imgur.com/JVxKZLN.png"
  }
];

let editandoIndex = -1;

// Actualizar fecha y hora
function actualizarFechaHora() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR');
  document.getElementById('fecha-hora').textContent = `${fecha} ${hora}`;
}

// Cargar proveedores en el select
function cargarProveedores() {
  const proveedores = JSON.parse(localStorage.getItem("proveedores")) || [];
  const selectProveedor = document.getElementById("proveedor");
  
  // Limpiar opciones existentes
  selectProveedor.innerHTML = '<option value="">Seleccionar proveedor</option>';
  
  // Agregar proveedores
  proveedores.forEach(proveedor => {
    const option = document.createElement('option');
    option.value = `${proveedor.nombre} ${proveedor.apellido}`;
    option.textContent = `${proveedor.nombre} ${proveedor.apellido} - ${proveedor.tipoProducto}`;
    selectProveedor.appendChild(option);
  });
}

// Mostrar productos al cargar
mostrarProductos();
cargarProveedores();

// Event listener para el formulario
document.getElementById("formularioProducto").addEventListener("submit", function (e) {
  e.preventDefault();

  const codigo = document.getElementById("codigo").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const precio = parseFloat(document.getElementById("precio").value.trim());
  const stock = parseInt(document.getElementById("stock").value.trim());
  let imagen = document.getElementById("imagen").value.trim();
  const proveedor = document.getElementById("proveedor").value;
  
  // Si no hay imagen, usar una por defecto
  if (!imagen) {
    imagen = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
  }

  if (!codigo || !descripcion || isNaN(precio) || isNaN(stock)) {
    alert("⚠️ Todos los campos son obligatorios, excepto la imagen y proveedor.");
    return;
  }

  if (precio < 0 || stock < 0) {
    alert("⚠️ El precio y stock deben ser valores positivos.");
    return;
  }

  const producto = { codigo, descripcion, precio, stock, imagen, proveedor };

  if (editandoIndex !== -1) {
    // Actualizar producto existente
    productos[editandoIndex] = producto;
    alert("🔁 Producto actualizado exitosamente.");
    editandoIndex = -1;
  } else {
    // Verificar si el código ya existe
    const existe = productos.find(p => p.codigo === codigo);
    if (existe) {
      alert("⚠️ Ya existe un producto con ese código.");
      return;
    }
    
    // Agregar nuevo producto
    productos.push(producto);
    alert("✅ Producto agregado exitosamente.");
  }

  guardarProductos();
  this.reset();
  mostrarProductos();
  actualizarEstadisticas();
});

// Mostrar productos en la tabla
function mostrarProductos() {
  const tabla = document.getElementById("tablaStock");
  tabla.innerHTML = "";

  if (productos.length === 0) {
    tabla.innerHTML = '<tr><td colspan="5" class="no-productos">No hay productos registrados</td></tr>';
    return;
  }

  productos.forEach((producto, i) => {
    const fila = document.createElement("tr");
    const stockClass = producto.stock <= 5 ? 'stock-bajo' : producto.stock <= 15 ? 'stock-medio' : 'stock-alto';
    
    fila.innerHTML = `
      <td>${producto.codigo}</td>
      <td>${producto.descripcion}</td>
      <td>$${producto.precio.toFixed(2)}</td>
      <td class="${stockClass}">${producto.stock}</td>
      <td>${producto.proveedor || '-'}</td>
      <td>
        <button onclick="editarProducto(${i})" class="btn-editar" title="Editar">
          <i class="fas fa-edit"></i>
        </button>
        <button onclick="eliminarProducto(${i})" class="btn-eliminar" title="Eliminar">
          <i class="fas fa-trash"></i>
        </button>
        <button onclick="ajustarStock(${i})" class="btn-stock" title="Ajustar Stock">
          <i class="fas fa-boxes"></i>
        </button>
      </td>
    `;
    tabla.appendChild(fila);
  });
}

// Editar producto
function editarProducto(index) {
  const producto = productos[index];
  editandoIndex = index;
  
  document.getElementById("codigo").value = producto.codigo;
  document.getElementById("descripcion").value = producto.descripcion;
  document.getElementById("precio").value = producto.precio;
  document.getElementById("stock").value = producto.stock;
  document.getElementById("imagen").value = producto.imagen;
  document.getElementById("proveedor").value = producto.proveedor || "";
  
  // Cambiar texto del botón
  const submitBtn = document.querySelector('#formularioProducto button[type="submit"]');
  submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Producto';
  
  // Scroll al formulario
  document.querySelector('.formulario-stock').scrollIntoView({ behavior: 'smooth' });
}

// Eliminar producto
function eliminarProducto(index) {
  const producto = productos[index];
  if (confirm(`¿Estás seguro que querés eliminar el producto "${producto.descripcion}"?`)) {
    productos.splice(index, 1);
    guardarProductos();
    mostrarProductos();
    actualizarEstadisticas();
    alert("🗑️ Producto eliminado exitosamente.");
  }
}

// Ajustar stock
function ajustarStock(index) {
  const producto = productos[index];
  const nuevoStock = prompt(`Stock actual de "${producto.descripcion}": ${producto.stock}\nIngrese el nuevo stock:`, producto.stock);
  
  if (nuevoStock !== null && !isNaN(nuevoStock) && parseInt(nuevoStock) >= 0) {
    productos[index].stock = parseInt(nuevoStock);
    guardarProductos();
    mostrarProductos();
    actualizarEstadisticas();
    alert("📦 Stock actualizado exitosamente.");
  }
}

// Limpiar formulario
function limpiarFormulario() {
  document.getElementById("formularioProducto").reset();
  editandoIndex = -1;
  
  // Restaurar texto del botón
  const submitBtn = document.querySelector('#formularioProducto button[type="submit"]');
  submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
}

// Guardar productos en localStorage
function guardarProductos() {
  localStorage.setItem("productos", JSON.stringify(productos));
}

// Exportar stock
function exportarStock() {
  const dataStr = JSON.stringify(productos, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `stock_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
  alert("📤 Stock exportado exitosamente.");
}

// Importar stock
function importarStock() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  
  input.onchange = function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const nuevosProductos = JSON.parse(e.target.result);
          
          if (!Array.isArray(nuevosProductos)) {
            alert("❌ El archivo no contiene una lista válida de productos.");
            return;
          }
          
          // Mostrar opciones de importación
          mostrarOpcionesImportacion(nuevosProductos);
          
        } catch (error) {
          alert("❌ Error al importar el archivo. Verifique que sea un archivo JSON válido.");
        }
      };
      reader.readAsText(file);
    }
  };
  
  input.click();
}

// Función para mostrar opciones de importación
function mostrarOpcionesImportacion(nuevosProductos) {
  // Validar estructura de productos
  const productosValidos = validarEstructuraProductos(nuevosProductos);
  if (productosValidos.length === 0) {
    alert("❌ No se encontraron productos válidos para importar. Verifique la estructura del archivo.");
    return;
  }
  
  const productosActuales = productos.length;
  const productosNuevos = productosValidos.length;
  
  // Crear modal de opciones
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  `;
  
  const contenido = document.createElement('div');
  contenido.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 15px;
    max-width: 500px;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  `;
  
  contenido.innerHTML = `
    <h3 style="color: #333; margin-bottom: 20px;">
      <i class="fas fa-upload"></i> Opciones de Importación
    </h3>
    
    <div style="margin-bottom: 25px;">
      <p style="color: #666; margin-bottom: 10px;">
        <strong>Productos actuales:</strong> ${productosActuales}
      </p>
      <p style="color: #666; margin-bottom: 10px;">
        <strong>Productos a importar:</strong> ${productosNuevos}
      </p>
    </div>
    
    <div style="display: flex; gap: 15px; justify-content: center; margin-bottom: 20px;">
      <button id="btnAgregar" style="
        padding: 12px 25px;
        background: #28a745;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
      ">
        <i class="fas fa-plus"></i> Agregar a la Lista Actual
      </button>
      
      <button id="btnReemplazar" style="
        padding: 12px 25px;
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
      ">
        <i class="fas fa-sync"></i> Reemplazar Todo
      </button>
    </div>
    
    <button id="btnCancelar" style="
      padding: 10px 20px;
      background: #6c757d;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
    ">
      <i class="fas fa-times"></i> Cancelar
    </button>
    
    <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; text-align: left;">
      <p style="margin: 0; font-size: 12px; color: #666;">
        <strong>💡 Agregar a la Lista Actual:</strong> Los nuevos productos se sumarán a los existentes, manteniendo todos los datos actuales.
      </p>
      <p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">
        <strong>⚠️ Reemplazar Todo:</strong> Se eliminarán todos los productos actuales y se cargarán solo los nuevos.
      </p>
    </div>
  `;
  
  modal.appendChild(contenido);
  document.body.appendChild(modal);
  
  // Event listeners para los botones
  document.getElementById('btnAgregar').onclick = () => {
    importarAgregando(productosValidos);
    document.body.removeChild(modal);
  };
  
  document.getElementById('btnReemplazar').onclick = () => {
    if (confirm('⚠️ ¿Está seguro de que desea reemplazar TODOS los productos actuales? Esta acción no se puede deshacer.')) {
      importarReemplazando(productosValidos);
      document.body.removeChild(modal);
    }
  };
  
  document.getElementById('btnCancelar').onclick = () => {
    document.body.removeChild(modal);
  };
  
  // Cerrar modal al hacer clic fuera
  modal.onclick = (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  };
}

// Función para importar agregando a la lista actual
function importarAgregando(nuevosProductos) {
  const productosActuales = [...productos];
  let productosAgregados = 0;
  let productosActualizados = 0;
  let productosDuplicados = 0;
  let productosConDuplicados = [];
  
  // Primero, identificar todos los duplicados
  nuevosProductos.forEach(nuevoProducto => {
    const productoExistente = productosActuales.find(p => p.codigo === nuevoProducto.codigo);
    
    if (productoExistente) {
      productosConDuplicados.push({
        nuevo: nuevoProducto,
        existente: productoExistente
      });
    }
  });
  
  // Si hay duplicados, mostrar opción de procesar todos juntos
  if (productosConDuplicados.length > 0) {
    const mensajeDuplicados = `Se encontraron ${productosConDuplicados.length} productos duplicados.\n\n`;
    const opcion = confirm(mensajeDuplicados + 
      "¿Desea procesar todos los duplicados de la misma manera?\n\n" +
      "• 'Aceptar': Actualizar todos los productos duplicados\n" +
      "• 'Cancelar': Preguntar individualmente por cada duplicado");
    
    if (opcion) {
      // Actualizar todos los duplicados automáticamente
      productosConDuplicados.forEach(duplicado => {
        Object.assign(duplicado.existente, duplicado.nuevo);
        productosActualizados++;
      });
    } else {
      // Preguntar individualmente por cada duplicado
      productosConDuplicados.forEach(duplicado => {
        if (confirm(`El producto "${duplicado.nuevo.descripcion}" (Código: ${duplicado.nuevo.codigo}) ya existe.\n\n¿Desea actualizarlo con los nuevos datos?`)) {
          Object.assign(duplicado.existente, duplicado.nuevo);
          productosActualizados++;
        } else {
          productosDuplicados++;
        }
      });
    }
  }
  
  // Agregar productos nuevos (no duplicados)
  nuevosProductos.forEach(nuevoProducto => {
    const productoExistente = productosActuales.find(p => p.codigo === nuevoProducto.codigo);
    
    if (!productoExistente) {
      // Producto nuevo - agregarlo
      productosActuales.push(nuevoProducto);
      productosAgregados++;
    }
  });
  
  // Actualizar la lista principal
  productos = productosActuales;
  guardarProductos();
  mostrarProductos();
  actualizarEstadisticas();
  
  // Mostrar resumen de la importación
  mostrarResumenImportacion(productosAgregados, productosActualizados, productosDuplicados);
}

// Función para importar reemplazando todo
function importarReemplazando(nuevosProductos) {
  productos = [...nuevosProductos];
  guardarProductos();
  mostrarProductos();
  actualizarEstadisticas();
  
  alert(`📥 Stock reemplazado exitosamente.\n\nSe importaron ${nuevosProductos.length} productos.`);
}

// Función para mostrar resumen de la importación
function mostrarResumenImportacion(agregados, actualizados, duplicados) {
  let mensaje = `📥 Importación completada exitosamente!\n\n`;
  mensaje += `✅ Productos agregados: ${agregados}\n`;
  mensaje += `🔄 Productos actualizados: ${actualizados}\n`;
  mensaje += `⚠️ Productos duplicados (no procesados): ${duplicados}\n\n`;
  mensaje += `Total de productos en stock: ${productos.length}`;
  
  alert(mensaje);
}

// Función para validar la estructura de productos
function validarEstructuraProductos(productos) {
  const productosValidos = [];
  let productosInvalidos = 0;
  
  productos.forEach((producto, index) => {
    // Verificar campos obligatorios
    if (!producto.codigo || !producto.descripcion || !producto.precio || producto.stock === undefined) {
      console.warn(`Producto ${index + 1} inválido:`, producto);
      productosInvalidos++;
      return;
    }
    
    // Verificar tipos de datos
    if (typeof producto.codigo !== 'string' || 
        typeof producto.descripcion !== 'string' || 
        typeof producto.precio !== 'number' || 
        typeof producto.stock !== 'number') {
      console.warn(`Producto ${index + 1} con tipos de datos incorrectos:`, producto);
      productosInvalidos++;
      return;
    }
    
    // Verificar valores válidos
    if (producto.precio < 0 || producto.stock < 0) {
      console.warn(`Producto ${index + 1} con valores negativos:`, producto);
      productosInvalidos++;
      return;
    }
    
    // Agregar campos por defecto si no existen
    const productoValidado = {
      codigo: producto.codigo.trim(),
      descripcion: producto.descripcion.trim(),
      precio: parseFloat(producto.precio),
      stock: parseInt(producto.stock),
      imagen: producto.imagen || "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto",
      proveedor: producto.proveedor || "Sin especificar"
    };
    
    productosValidos.push(productoValidado);
  });
  
  if (productosInvalidos > 0) {
    console.log(`⚠️ Se encontraron ${productosInvalidos} productos con estructura inválida que fueron omitidos.`);
  }
  
  return productosValidos;
}

// Actualizar estadísticas
function actualizarEstadisticas() {
  const totalProductos = productos.length;
  const stockBajo = productos.filter(p => p.stock <= 5).length;
  const stockMedio = productos.filter(p => p.stock > 5 && p.stock <= 15).length;
  const stockAlto = productos.filter(p => p.stock > 15).length;
  
  console.log(`Estadísticas: Total=${totalProductos}, Bajo=${stockBajo}, Medio=${stockMedio}, Alto=${stockAlto}`);
}

// Previsualizar imagen
function previsualizarImagen() {
  const urlImagen = document.getElementById('imagen').value.trim();
  if (urlImagen) {
    const img = new Image();
    img.onload = function() {
      alert("✅ Imagen válida - Se cargará correctamente\n\nURL: " + urlImagen + "\n\nDimensiones: " + this.width + "x" + this.height + " píxeles");
    };
    img.onerror = function() {
      alert("⚠️ La URL de imagen no es válida o no se puede cargar\n\nURL: " + urlImagen + "\n\nSugerencias:\n• Verifica que la URL sea correcta\n• Asegúrate de que la imagen sea pública\n• Prueba con una imagen de ejemplo:\nhttps://via.placeholder.com/200x300/667eea/ffffff?text=Producto");
    };
    img.src = urlImagen;
  } else {
    alert("ℹ️ Campo de imagen vacío. Se usará una imagen por defecto.");
  }
}

// Validar URL de imagen
function validarURLImagen(url) {
  if (!url || url.trim() === "") {
    return false;
  }
  
  // Verificar que sea una URL válida
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Volver al menú
function volverMenu() {
  window.location.href = 'menu.html';
}

// Inicializar
actualizarFechaHora();
setInterval(actualizarFechaHora, 1000);
actualizarEstadisticas();
