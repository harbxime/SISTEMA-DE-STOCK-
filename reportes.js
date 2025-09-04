// Gestión de Reportes Diarios
let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
let reporteActual = [];

// Actualizar fecha y hora
function actualizarFechaHora() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR');
  document.getElementById('fecha-hora').textContent = `${fecha} ${hora}`;
}

// Cargar estadísticas del día
function cargarEstadisticasDia() {
  const hoy = new Date().toISOString().split('T')[0];
  const ventasHoy = ventas.filter(venta => venta.fecha.startsWith(hoy));
  
  const totalVentas = ventasHoy.reduce((sum, venta) => sum + venta.total, 0);
  const totalProductos = ventasHoy.reduce((sum, venta) => sum + venta.productos.length, 0);
  const totalTransacciones = ventasHoy.length;
  const promedioVenta = totalTransacciones > 0 ? totalVentas / totalTransacciones : 0;
  
  document.getElementById('totalVentas').textContent = `$${totalVentas.toFixed(2)}`;
  document.getElementById('totalProductos').textContent = totalProductos;
  document.getElementById('totalTransacciones').textContent = totalTransacciones;
  document.getElementById('promedioVenta').textContent = `$${promedioVenta.toFixed(2)}`;
}

// Generar reporte por fechas
function generarReporte() {
  const fechaInicio = document.getElementById('fechaInicio').value;
  const fechaFin = document.getElementById('fechaFin').value;
  
  if (!fechaInicio || !fechaFin) {
    alert('Por favor seleccione las fechas de inicio y fin');
    return;
  }
  
  if (fechaInicio > fechaFin) {
    alert('La fecha de inicio no puede ser mayor a la fecha de fin');
    return;
  }
  
  reporteActual = ventas.filter(venta => {
    const fechaVenta = venta.fecha;
    return fechaVenta >= fechaInicio && fechaVenta <= fechaFin;
  });
  
  mostrarReporte();
}

// Reporte del día actual
function reporteHoy() {
  const hoy = new Date().toISOString().split('T')[0];
  document.getElementById('fechaInicio').value = hoy;
  document.getElementById('fechaFin').value = hoy;
  
  reporteActual = ventas.filter(venta => venta.fecha === hoy);
  mostrarReporte();
}

// Mostrar reporte en la tabla
function mostrarReporte() {
  const tabla = document.getElementById('tablaVentas');
  const resumen = document.getElementById('resumenVentas');
  const noVentas = document.getElementById('noVentas');
  
  if (reporteActual.length === 0) {
    tabla.innerHTML = '';
    resumen.style.display = 'none';
    noVentas.style.display = 'block';
    return;
  }
  
  // Calcular estadísticas del reporte
  const totalVentas = reporteActual.reduce((sum, venta) => sum + venta.total, 0);
  const totalProductos = reporteActual.reduce((sum, venta) => sum + venta.productos.length, 0);
  const totalTransacciones = reporteActual.length;
  
  // Mostrar resumen
  const fechaInicio = document.getElementById('fechaInicio').value;
  const fechaFin = document.getElementById('fechaFin').value;
  const periodo = fechaInicio === fechaFin ? fechaInicio : `${fechaInicio} - ${fechaFin}`;
  
  document.getElementById('periodoResumen').textContent = periodo;
  document.getElementById('totalResumen').textContent = `$${totalVentas.toFixed(2)}`;
  document.getElementById('productosResumen').textContent = totalProductos;
  document.getElementById('transaccionesResumen').textContent = totalTransacciones;
  
  resumen.style.display = 'block';
  noVentas.style.display = 'none';
  
  // Mostrar ventas en tabla
  tabla.innerHTML = '';
  
  reporteActual.forEach((venta, index) => {
    const fecha = new Date(venta.fecha + 'T' + venta.hora);
    const fila = `
      <tr>
        <td>${fecha.toLocaleDateString('es-AR')}</td>
        <td>${fecha.toLocaleTimeString('es-AR')}</td>
        <td>${venta.productos.length} productos</td>
        <td>$${venta.total.toFixed(2)}</td>
        <td>$${venta.pago.toFixed(2)}</td>
        <td>$${venta.cambio.toFixed(2)}</td>
        <td>
          <button onclick="verDetalleVenta(${index})" class="btn-accion" style="padding: 5px 10px; font-size: 12px;">
            <i class="fas fa-eye"></i>
          </button>
          <button onclick="imprimirVenta(${index})" class="btn-accion" style="padding: 5px 10px; font-size: 12px;">
            <i class="fas fa-print"></i>
          </button>
        </td>
      </tr>
    `;
    tabla.innerHTML += fila;
  });
}

// Ver detalle de una venta específica
function verDetalleVenta(index) {
  const venta = reporteActual[index];
  
  let detalles = `📋 DETALLE DE VENTA\n\n`;
  detalles += `📅 Fecha: ${new Date(venta.fecha + 'T' + venta.hora).toLocaleString('es-AR')}\n`;
  detalles += `💰 Total: $${venta.total.toFixed(2)}\n`;
  detalles += `💳 Pago: $${venta.pago.toFixed(2)}\n`;
  detalles += `🔄 Cambio: $${venta.cambio.toFixed(2)}\n\n`;
  detalles += `📦 PRODUCTOS:\n`;
  
  venta.productos.forEach(producto => {
    detalles += `• ${producto.descripcion} x${producto.cantidad} - $${(producto.precio * producto.cantidad).toFixed(2)}\n`;
  });
  
  alert(detalles);
}

// Imprimir venta específica
function imprimirVenta(index) {
  const venta = reporteActual[index];
  const fecha = new Date(venta.fecha + 'T' + venta.hora);
  
  let ticketContent = `
╔══════════════════════════════════════════════════════════════╗
║                    FULLSTOCK - TICKET                       ║
║                                                              ║
║ Fecha: ${fecha.toLocaleDateString('es-AR')}                    ║
║ Hora: ${fecha.toLocaleTimeString('es-AR')}                      ║
║                                                              ║
╠══════════════════════════════════════════════════════════════╣
║ PRODUCTO                    CANT  PRECIO    SUBTOTAL        ║
╠══════════════════════════════════════════════════════════════╣
`;

  venta.productos.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    const descripcion = item.descripcion.length > 25 ? 
      item.descripcion.substring(0, 22) + '...' : 
      item.descripcion.padEnd(25);
    
    ticketContent += `║ ${descripcion} ${item.cantidad.toString().padStart(3)} ${item.precio.toFixed(2).padStart(8)} ${subtotal.toFixed(2).padStart(10)} ║\n`;
  });

  ticketContent += `
╠══════════════════════════════════════════════════════════════╣
║ TOTAL:                                    ${venta.total.toFixed(2).padStart(10)} ║
║ PAGO:                                     ${venta.pago.toFixed(2).padStart(10)} ║
║ CAMBIO:                                   ${venta.cambio.toFixed(2).padStart(10)} ║
╠══════════════════════════════════════════════════════════════╣
║                    ¡GRACIAS POR SU COMPRA!                  ║
║                    www.fullstock.com                        ║
╚══════════════════════════════════════════════════════════════╝
`;

  const printWindow = window.open('', '_blank');
  printWindow.document.write('<html><head><title>Ticket de Venta</title><style>body{font-family:"Courier New",monospace;font-size:12px;margin:0;padding:10px;width:320px}.ticket{white-space:pre;line-height:1.2}@media print{body{margin:0}.ticket{font-size:10px}}</style></head><body><div class="ticket">' + ticketContent + '</div><script>window.onload=function(){window.print();setTimeout(function(){window.close()},1000)}</script></body></html>');
  printWindow.document.close();
}

// Imprimir reporte completo
function imprimirReporte() {
  if (reporteActual.length === 0) {
    alert('No hay datos para imprimir');
    return;
  }
  
  const fechaInicio = document.getElementById('fechaInicio').value;
  const fechaFin = document.getElementById('fechaFin').value;
  const periodo = fechaInicio === fechaFin ? fechaInicio : `${fechaInicio} - ${fechaFin}`;
  
  const totalVentas = reporteActual.reduce((sum, venta) => sum + venta.total, 0);
  const totalProductos = reporteActual.reduce((sum, venta) => sum + venta.productos.length, 0);
  const totalTransacciones = reporteActual.length;
  
  let reporteContent = `
╔══════════════════════════════════════════════════════════════╗
║                    FULLSTOCK - REPORTE                      ║
║                                                              ║
║ Período: ${periodo}                                    ║
║ Fecha de Reporte: ${new Date().toLocaleDateString('es-AR')}                    ║
║                                                              ║
╠══════════════════════════════════════════════════════════════╣
║ RESUMEN:                                                     ║
║ • Total Ventas: $${totalVentas.toFixed(2)}                                    ║
║ • Productos Vendidos: ${totalProductos}                                       ║
║ • Transacciones: ${totalTransacciones}                                        ║
║ • Promedio por Venta: $${(totalVentas / totalTransacciones).toFixed(2)}                                    ║
╠══════════════════════════════════════════════════════════════╣
║ DETALLE DE VENTAS:                                           ║
╠══════════════════════════════════════════════════════════════╣
`;

  reporteActual.forEach((venta, index) => {
    const fecha = new Date(venta.fecha + 'T' + venta.hora);
    reporteContent += `║ ${(index + 1).toString().padStart(2)}. ${fecha.toLocaleDateString('es-AR')} ${fecha.toLocaleTimeString('es-AR')} - $${venta.total.toFixed(2)} ║\n`;
  });

  reporteContent += `
╠══════════════════════════════════════════════════════════════╣
║                    www.fullstock.com                        ║
╚══════════════════════════════════════════════════════════════╝
`;

  const printWindow = window.open('', '_blank');
  printWindow.document.write('<html><head><title>Reporte de Ventas</title><style>body{font-family:"Courier New",monospace;font-size:12px;margin:0;padding:10px;width:320px}.reporte{white-space:pre;line-height:1.2}@media print{body{margin:0}.reporte{font-size:10px}}</style></head><body><div class="reporte">' + reporteContent + '</div><script>window.onload=function(){window.print();setTimeout(function(){window.close()},1000)}</script></body></html>');
  printWindow.document.close();
}

// Exportar reporte
function exportarReporte() {
  if (reporteActual.length === 0) {
    alert('No hay datos para exportar');
    return;
  }
  
  const data = {
    reporte: reporteActual,
    estadisticas: {
      totalVentas: reporteActual.reduce((sum, venta) => sum + venta.total, 0),
      totalProductos: reporteActual.reduce((sum, venta) => sum + venta.productos.length, 0),
      totalTransacciones: reporteActual.length,
      fechaInicio: document.getElementById('fechaInicio').value,
      fechaFin: document.getElementById('fechaFin').value
    },
    fecha: new Date().toISOString(),
    version: "1.0"
  };
  
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = "reporte_ventas_" + new Date().toISOString().split('T')[0] + ".json";
  link.click();
  
  URL.revokeObjectURL(url);
  alert("📤 Reporte exportado exitosamente.");
}

// Limpiar reporte
function limpiarReporte() {
  document.getElementById('fechaInicio').value = '';
  document.getElementById('fechaFin').value = '';
  document.getElementById('tablaVentas').innerHTML = '';
  document.getElementById('resumenVentas').style.display = 'none';
  document.getElementById('noVentas').style.display = 'none';
  reporteActual = [];
}

// Volver al menú
function volverMenu() {
  window.location.href = 'menu.html';
}

// Inicializar
actualizarFechaHora();
setInterval(actualizarFechaHora, 1000);
cargarEstadisticasDia();
reporteHoy(); // Cargar reporte del día por defecto
