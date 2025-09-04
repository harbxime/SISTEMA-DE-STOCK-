// Cargar productos desde localStorage (sincronizado con stock.js)
function cargarProductos() {
  const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
  
  // Convertir productos de stock a formato de ventas
  return productosStock.map(producto => ({
    codigo: producto.codigo,
    descripcion: producto.descripcion,
    precio: producto.precio,
    imagen: producto.imagen || "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto"
  }));
}

// Función para actualizar el stock de los productos vendidos
function actualizarStockProductos() {
  const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
  
  carrito.forEach(itemVendido => {
    const productoEnStock = productosStock.find(p => p.codigo === itemVendido.codigo);
    
    if (productoEnStock) {
      // Verificar que haya suficiente stock
      if (productoEnStock.stock < itemVendido.cantidad) {
        alert(`⚠️ ADVERTENCIA: Stock insuficiente para ${productoEnStock.descripcion}\nStock actual: ${productoEnStock.stock}\nVendiendo: ${itemVendido.cantidad}`);
        return false; // No se puede completar la venta
      }
      
      // Actualizar el stock
      productoEnStock.stock -= itemVendido.cantidad;
      
      // Si el stock llega a 0 o menos, marcarlo como agotado
      if (productoEnStock.stock <= 0) {
        productoEnStock.stock = 0;
        console.log(`⚠️ Producto ${productoEnStock.descripcion} se ha agotado`);
      }
    }
  });
  
  // Guardar los productos actualizados en localStorage
  localStorage.setItem("productos", JSON.stringify(productosStock));
  
  // Mostrar resumen de stock actualizado
  mostrarResumenStock();
  
  return true; // Venta completada exitosamente
}

// Función para mostrar resumen de stock actualizado
function mostrarResumenStock() {
  let resumen = "📦 Stock actualizado:\n\n";
  
  carrito.forEach(item => {
    const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
    const productoEnStock = productosStock.find(p => p.codigo === item.codigo);
    
    if (productoEnStock) {
      resumen += `• ${productoEnStock.descripcion}\n`;
      resumen += `  Stock anterior: ${productoEnStock.stock + item.cantidad}\n`;
      resumen += `  Vendido: ${item.cantidad}\n`;
      resumen += `  Stock actual: ${productoEnStock.stock}\n\n`;
    }
  });
  
  console.log(resumen);
}

// Base de datos de productos por defecto (solo si no hay productos en stock)
const productosDefault = [
  {
    codigo: "7790895001482",
    descripcion: "COCA LIGTH X 500",
    precio: 1650.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895001451",
    descripcion: "COCA-COLA LIGHT 1,5L",
    precio: 1850.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "7790895000997",
    descripcion: "COCA COLA 2,25L",
    precio: 2390.00,
    imagen: "https://i.imgur.com/H2m8T9V.png"
  },
  {
    codigo: "6666",
    descripcion: "ZANELA 110cc",
    precio: 800000.00,
    imagen: "https://i.imgur.com/JVxKZLN.png"
  },
  {
    codigo: "5555",
    descripcion: "ZANELA 50cc",
    precio: 600000.00,
    imagen: "https://i.imgur.com/JVxKZLN.png"
  },
  {
    codigo: "001",
    descripcion: "YERBA MATE 1KG",
    precio: 1200.00,
    imagen: "https://via.placeholder.com/200x300"
  },
  {
    codigo: "002",
    descripcion: "FIDEOS SPAGHETTI 500G",
    precio: 800.00,
    imagen: "https://via.placeholder.com/200x300"
  },
  {
    codigo: "003",
    descripcion: "AZUCAR BLANCA 1KG",
    precio: 950.00,
    imagen: "https://via.placeholder.com/200x300"
  }
];

// Obtener productos (prioridad: localStorage, luego default)
let productos = cargarProductos();
if (productos.length === 0) {
  productos = productosDefault;
}

let productoActual = null;
let carrito = [];

// Actualizar fecha y hora
function actualizarFechaHora() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR');
  document.getElementById('fecha-hora').textContent = `${fecha} ${hora}`;
  document.getElementById('fecha-hora-footer').textContent = `${fecha} ${hora}`;
}

// Recargar productos desde localStorage
function recargarProductos() {
  productos = cargarProductos();
  if (productos.length === 0) {
    productos = productosDefault;
  }
}

// Buscar producto por código
function buscarProducto() {
  // Recargar productos para obtener los más recientes
  recargarProductos();
  
  const codigo = document.getElementById("codigoBarras").value.trim();
  const cantidad = parseInt(document.getElementById("cantidad").value) || 1;

  if (!codigo) {
    alert("Por favor ingrese un código de producto");
    return;
  }

  productoActual = productos.find(p => p.codigo === codigo);

  if (productoActual) {
    // Mostrar información del producto
    document.getElementById("descripcionProducto").textContent = productoActual.descripcion;
    document.getElementById("precioProducto").textContent = productoActual.precio.toFixed(2);
    
    // Mostrar información del stock disponible
    const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
    const productoEnStock = productosStock.find(p => p.codigo === productoActual.codigo);
    
    if (productoEnStock) {
      const stockInfo = `Stock disponible: ${productoEnStock.stock} unidades`;
      document.getElementById("descripcionProducto").textContent += ` (${stockInfo})`;
      
      // Cambiar color según el stock
      if (productoEnStock.stock <= 5) {
        document.getElementById("descripcionProducto").style.color = "#dc3545"; // Rojo para stock bajo
      } else if (productoEnStock.stock <= 15) {
        document.getElementById("descripcionProducto").style.color = "#ffc107"; // Amarillo para stock medio
      } else {
        document.getElementById("descripcionProducto").style.color = "#333"; // Negro para stock normal
      }
    }
    
    // Mejorar el manejo de imágenes
    const imagenProducto = document.getElementById("imagenProducto");
    
    // Limpiar eventos previos
    imagenProducto.onerror = null;
    imagenProducto.onload = null;
    
    // Configurar manejo de errores
    imagenProducto.onerror = function() {
      console.log("Error cargando imagen:", productoActual.imagen);
      this.src = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
      this.style.display = "block";
    };
    
    // Configurar manejo de carga exitosa
    imagenProducto.onload = function() {
      console.log("Imagen cargada correctamente:", productoActual.imagen);
      this.style.display = "block";
    };
    
    // Intentar cargar la imagen
    if (productoActual.imagen && productoActual.imagen.trim() !== "") {
      imagenProducto.src = productoActual.imagen;
      imagenProducto.style.display = "block";
    } else {
      imagenProducto.src = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
      imagenProducto.style.display = "block";
    }
    
    // Agregar automáticamente al carrito
    agregarProducto();
    
    // Limpiar campo de código
    document.getElementById("codigoBarras").value = "";
    document.getElementById("codigoBarras").focus();
  } else {
    alert("❌ Producto no encontrado");
    limpiarProductoActual();
  }
}

// Limpiar información del producto actual
function limpiarProductoActual() {
  document.getElementById("descripcionProducto").textContent = "Seleccione un producto";
  document.getElementById("precioProducto").textContent = "0.00";
  const imagenProducto = document.getElementById("imagenProducto");
  imagenProducto.src = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
  imagenProducto.style.display = "block";
  document.getElementById("descripcionProducto").style.color = "#333"; // Resetear color
  productoActual = null;
}

// Agregar producto al carrito
function agregarProducto() {
  if (!productoActual) {
    alert("Buscá un producto primero");
    return;
  }

  const cantidad = parseInt(document.getElementById("cantidad").value) || 1;
  
  // Verificar stock disponible antes de agregar al carrito
  const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
  const productoEnStock = productosStock.find(p => p.codigo === productoActual.codigo);
  
  if (productoEnStock) {
    // Calcular cantidad total en el carrito (incluyendo la que ya está)
    const cantidadEnCarrito = carrito.find(p => p.codigo === productoActual.codigo)?.cantidad || 0;
    const cantidadTotal = cantidadEnCarrito + cantidad;
    
    if (cantidadTotal > productoEnStock.stock) {
      alert(`⚠️ Stock insuficiente para ${productoEnStock.descripcion}\nStock disponible: ${productoEnStock.stock}\nCantidad solicitada: ${cantidadTotal}`);
      return;
    }
  }
  
  const existente = carrito.find(p => p.codigo === productoActual.codigo);
  
  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({ 
      ...productoActual, 
      cantidad: cantidad 
    });
  }

  mostrarCompra();
  limpiarProductoActual();
}

// Mostrar productos en la tabla
function mostrarCompra() {
  const tabla = document.getElementById("tablaCompra");
  tabla.innerHTML = "";
  let total = 0;
  let stockBajo = false;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    // Verificar stock disponible
    const productosStock = JSON.parse(localStorage.getItem("productos")) || [];
    const productoEnStock = productosStock.find(p => p.codigo === item.codigo);
    
    let stockClass = "";
    let stockInfo = "";
    
    if (productoEnStock) {
      const stockRestante = productoEnStock.stock - item.cantidad;
      if (stockRestante <= 5) {
        stockClass = "stock-bajo";
        stockInfo = ` ⚠️ Stock restante: ${stockRestante}`;
        stockBajo = true;
      } else if (stockRestante <= 15) {
        stockClass = "stock-medio";
        stockInfo = ` ⚡ Stock restante: ${stockRestante}`;
      }
    }

    const fila = `
      <tr class="${stockClass}">
        <td>${item.codigo}</td>
        <td>${item.descripcion}${stockInfo}</td>
        <td>${item.cantidad}</td>
        <td>$${item.precio.toFixed(2)}</td>
        <td>$${subtotal.toFixed(2)}</td>
      </tr>
    `;
    tabla.innerHTML += fila;
  });

  document.getElementById("displayTotal").textContent = `$${total.toFixed(2)}`;
  calcularCambio();
  
  // Mostrar advertencia si hay stock bajo
  if (stockBajo) {
    console.log("⚠️ ADVERTENCIA: Algunos productos tendrán stock bajo después de esta venta");
  }
}

// Calcular cambio
function calcularCambio() {
  const pago = parseFloat(document.getElementById("pagoCliente").value) || 0;
  const total = parseFloat(document.getElementById("displayTotal").textContent.replace('$', '')) || 0;

  if (pago >= total) {
    const cambio = pago - total;
    document.getElementById("displayCambio").textContent = `$${cambio.toFixed(2)}`;
  } else {
    document.getElementById("displayCambio").textContent = "$0.00";
  }
}

// Procesar pago
function procesarPago() {
  const total = parseFloat(document.getElementById("displayTotal").textContent.replace('$', '')) || 0;
  
  if (total === 0) {
    alert("No hay productos en la venta");
    return;
  }

  const pago = prompt(`Total a pagar: $${total.toFixed(2)}\nIngrese el monto del pago:`);
  
  if (pago && !isNaN(pago)) {
    document.getElementById("pagoCliente").value = pago;
    calcularCambio();
  }
}

// Imprimir ticket
function imprimirTicket() {
  if (carrito.length === 0) {
    alert("No hay productos para imprimir");
    return;
  }

  const total = parseFloat(document.getElementById("displayTotal").textContent.replace('$', ''));
  const pago = parseFloat(document.getElementById("pagoCliente").value) || 0;
  const cambio = pago - total;

  // Crear contenido del ticket
  let ticketContent = `
╔══════════════════════════════════════════════════════════════╗
║                    FULLSTOCK - TICKET                       ║
║                                                              ║
║ Fecha: ${new Date().toLocaleDateString('es-AR')}                    ║
║ Hora: ${new Date().toLocaleTimeString('es-AR')}                      ║
║                                                              ║
╠══════════════════════════════════════════════════════════════╣
║ PRODUCTO                    CANT  PRECIO    SUBTOTAL        ║
╠══════════════════════════════════════════════════════════════╣
`;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    const descripcion = item.descripcion.length > 25 ? 
      item.descripcion.substring(0, 22) + '...' : 
      item.descripcion.padEnd(25);
    
    ticketContent += `║ ${descripcion} ${item.cantidad.toString().padStart(3)} ${item.precio.toFixed(2).padStart(8)} ${subtotal.toFixed(2).padStart(10)} ║\n`;
  });

  ticketContent += `
╠══════════════════════════════════════════════════════════════╣
║ TOTAL:                                    ${total.toFixed(2).padStart(10)} ║
║ PAGO:                                     ${pago.toFixed(2).padStart(10)} ║
║ CAMBIO:                                   ${cambio.toFixed(2).padStart(10)} ║
╠══════════════════════════════════════════════════════════════╣
║                    ¡GRACIAS POR SU COMPRA!                  ║
║                    www.fullstock.com                        ║
╚══════════════════════════════════════════════════════════════╝
`;

  // Abrir ventana de impresión
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Ticket de Venta</title>
        <style>
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            margin: 0;
            padding: 10px;
            width: 320px; /* Ancho para impresora 58mm */
          }
          .ticket {
            white-space: pre;
            line-height: 1.2;
          }
          @media print {
            body { margin: 0; }
            .ticket { font-size: 10px; }
          }
        </style>
      </head>
      <body>
        <div class="ticket">${ticketContent}</div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 1000);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

// Finalizar venta
function finalizarVenta() {
  if (carrito.length === 0) {
    alert("No hay productos en la venta");
    return;
  }

  const total = parseFloat(document.getElementById("displayTotal").textContent.replace('$', ''));
  const pago = parseFloat(document.getElementById("pagoCliente").value) || 0;
  const imprimir = document.getElementById("imprimirTicket").checked;

  if (pago < total) {
    alert("El pago es insuficiente");
    return;
  }

  // Verificar y actualizar stock antes de finalizar la venta
  if (!actualizarStockProductos()) {
    alert("❌ No se puede completar la venta. Verifique el stock disponible.");
    return;
  }

  // Guardar venta en localStorage
  const venta = {
    id: Date.now(),
    fecha: new Date().toISOString().split('T')[0],
    hora: new Date().toLocaleTimeString('es-AR'),
    productos: [...carrito],
    total: total,
    pago: pago,
    cambio: pago - total,
    timestamp: new Date().toISOString()
  };

  // Obtener ventas existentes
  let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
  ventas.push(venta);
  localStorage.setItem("ventas", JSON.stringify(ventas));

  if (imprimir) {
    imprimirTicket();
  }

  const mensaje = imprimir ? 
    "✅ Venta finalizada e imprimiendo ticket..." : 
    "✅ Venta finalizada sin ticket";
  
  alert(mensaje);
  vaciarCompra();
}

// Vaciar compra
function vaciarCompra() {
  carrito = [];
  mostrarCompra();
  document.getElementById("pagoCliente").value = "";
  document.getElementById("displayCambio").textContent = "$0.00";
  limpiarProductoActual();
}

// Funciones de navegación
function abrirConsulta() {
  window.location.href = "consulta.html";
}

function abrirConfiguracion() {
  alert("Módulo de configuración en desarrollo");
}

function abrirInformacion() {
  alert("FullStock v2.0\nSistema de Gestión Comercial\nwww.fullstock.com");
}

// Verificar si hay producto para vender desde consulta
function verificarProductoParaVender() {
  const productoParaVender = localStorage.getItem('productoParaVender');
  if (productoParaVender) {
    productoActual = JSON.parse(productoParaVender);
    document.getElementById("descripcionProducto").textContent = productoActual.descripcion;
    document.getElementById("precioProducto").textContent = productoActual.precio.toFixed(2);
    
    const imagenProducto = document.getElementById("imagenProducto");
    
    // Limpiar eventos previos
    imagenProducto.onerror = null;
    imagenProducto.onload = null;
    
    // Configurar manejo de errores
    imagenProducto.onerror = function() {
      console.log("Error cargando imagen:", productoActual.imagen);
      this.src = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
      this.style.display = "block";
    };
    
    // Configurar manejo de carga exitosa
    imagenProducto.onload = function() {
      console.log("Imagen cargada correctamente:", productoActual.imagen);
      this.style.display = "block";
    };
    
    // Intentar cargar la imagen
    if (productoActual.imagen && productoActual.imagen.trim() !== "") {
      imagenProducto.src = productoActual.imagen;
      imagenProducto.style.display = "block";
    } else {
      imagenProducto.src = "https://via.placeholder.com/200x300/667eea/ffffff?text=Producto";
      imagenProducto.style.display = "block";
    }
    
    agregarProducto();
    localStorage.removeItem('productoParaVender');
  }
}

// Permitir búsqueda con Enter
document.getElementById("codigoBarras").addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    buscarProducto();
  }
});



// Inicializar
actualizarFechaHora();
setInterval(actualizarFechaHora, 1000);
verificarProductoParaVender();
