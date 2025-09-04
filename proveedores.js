// Gestión de Proveedores
let proveedores = JSON.parse(localStorage.getItem("proveedores")) || [];
let proveedorEditando = null;

// Actualizar fecha y hora
function actualizarFechaHora() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR');
  document.getElementById('fecha-hora').textContent = `${fecha} ${hora}`;
}

// Cargar proveedores en la tabla
function cargarProveedores() {
  const tabla = document.getElementById("tablaProveedores");
  tabla.innerHTML = "";

  proveedores.forEach((proveedor, index) => {
    const fila = `
      <tr>
        <td>${proveedor.nombre} ${proveedor.apellido}</td>
        <td>${proveedor.telefono}</td>
        <td>${proveedor.tipoProducto}</td>
        <td>${proveedor.empresa || '-'}</td>
        <td>${proveedor.email || '-'}</td>
        <td class="acciones-proveedor">
          <button onclick="editarProveedor(${index})" class="btn-accion btn-accion-pequeno">
            <i class="fas fa-edit"></i>
          </button>
          <button onclick="verProveedor(${index})" class="btn-accion btn-accion-pequeno">
            <i class="fas fa-eye"></i>
          </button>
          <button onclick="eliminarProveedor(${index})" class="btn-accion btn-accion-pequeno btn-danger">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
    tabla.innerHTML += fila;
  });
}

// Guardar proveedor
function guardarProveedor(event) {
  event.preventDefault();
  
  const proveedor = {
    id: Date.now(),
    nombre: document.getElementById("nombre").value.trim(),
    apellido: document.getElementById("apellido").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    email: document.getElementById("email").value.trim(),
    tipoProducto: document.getElementById("tipoProducto").value,
    empresa: document.getElementById("empresa").value.trim(),
    direccion: document.getElementById("direccion").value.trim(),
    observaciones: document.getElementById("observaciones").value.trim(),
    fechaCreacion: new Date().toISOString()
  };

  if (proveedorEditando !== null) {
    // Editar proveedor existente
    proveedores[proveedorEditando] = { ...proveedores[proveedorEditando], ...proveedor };
    proveedorEditando = null;
    alert("✅ Proveedor actualizado exitosamente");
  } else {
    // Agregar nuevo proveedor
    proveedores.push(proveedor);
    alert("✅ Proveedor registrado exitosamente");
  }

  localStorage.setItem("proveedores", JSON.stringify(proveedores));
  cargarProveedores();
  limpiarFormulario();
}

// Editar proveedor
function editarProveedor(index) {
  const proveedor = proveedores[index];
  proveedorEditando = index;
  
  document.getElementById("nombre").value = proveedor.nombre;
  document.getElementById("apellido").value = proveedor.apellido;
  document.getElementById("telefono").value = proveedor.telefono;
  document.getElementById("email").value = proveedor.email || "";
  document.getElementById("tipoProducto").value = proveedor.tipoProducto;
  document.getElementById("empresa").value = proveedor.empresa || "";
  document.getElementById("direccion").value = proveedor.direccion || "";
  document.getElementById("observaciones").value = proveedor.observaciones || "";
  
  document.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Actualizar Proveedor';
  
  // Scroll al formulario
  document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Ver detalles del proveedor
function verProveedor(index) {
  const proveedor = proveedores[index];
  
  let detalles = `📋 DETALLES DEL PROVEEDOR\n\n`;
  detalles += `👤 Nombre: ${proveedor.nombre} ${proveedor.apellido}\n`;
  detalles += `📞 Teléfono: ${proveedor.telefono}\n`;
  detalles += `📧 Email: ${proveedor.email || 'No especificado'}\n`;
  detalles += `🏢 Empresa: ${proveedor.empresa || 'No especificada'}\n`;
  detalles += `📦 Tipo de Producto: ${proveedor.tipoProducto}\n`;
  detalles += `📍 Dirección: ${proveedor.direccion || 'No especificada'}\n`;
  detalles += `📝 Observaciones: ${proveedor.observaciones || 'Sin observaciones'}\n`;
  detalles += `📅 Fecha de Registro: ${new Date(proveedor.fechaCreacion).toLocaleDateString('es-AR')}`;
  
  alert(detalles);
}

// Eliminar proveedor
function eliminarProveedor(index) {
  const proveedor = proveedores[index];
  
  if (confirm(`¿Está seguro que desea eliminar al proveedor ${proveedor.nombre} ${proveedor.apellido}?`)) {
    proveedores.splice(index, 1);
    localStorage.setItem("proveedores", JSON.stringify(proveedores));
    cargarProveedores();
    alert("🗑️ Proveedor eliminado exitosamente");
  }
}

// Limpiar formulario
function limpiarFormulario() {
  document.getElementById("formProveedor").reset();
  proveedorEditando = null;
  document.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Guardar Proveedor';
}

// Exportar proveedores
function exportarProveedores() {
  const data = {
    proveedores: proveedores,
    fecha: new Date().toISOString(),
    version: "1.0"
  };
  
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = "proveedores_fullstock_" + new Date().toISOString().split('T')[0] + ".json";
  link.click();
  
  URL.revokeObjectURL(url);
  alert("📤 Proveedores exportados exitosamente.");
}

// Importar proveedores
function importarProveedores() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  
  input.onchange = function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const data = JSON.parse(e.target.result);
          
          if (!data.proveedores || !Array.isArray(data.proveedores)) {
            alert("❌ El archivo no contiene una lista válida de proveedores.");
            return;
          }
          
          // Mostrar opciones de importación
          mostrarOpcionesImportacionProveedores(data.proveedores);
          
        } catch (error) {
          alert("❌ Error al importar el archivo. Verifique que sea un archivo JSON válido.");
        }
      };
      reader.readAsText(file);
    }
  };
  
  input.click();
}

// Función para mostrar opciones de importación de proveedores
function mostrarOpcionesImportacionProveedores(nuevosProveedores) {
  const proveedoresActuales = proveedores.length;
  const proveedoresNuevos = nuevosProveedores.length;
  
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
      <i class="fas fa-upload"></i> Opciones de Importación de Proveedores
    </h3>
    
    <div style="margin-bottom: 25px;">
      <p style="color: #666; margin-bottom: 10px;">
        <strong>Proveedores actuales:</strong> ${proveedoresActuales}
      </p>
      <p style="color: #666; margin-bottom: 10px;">
        <strong>Proveedores a importar:</strong> ${proveedoresNuevos}
      </p>
    </div>
    
    <div style="display: flex; gap: 15px; justify-content: center; margin-bottom: 20px;">
      <button id="btnAgregarProv" style="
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
      
      <button id="btnReemplazarProv" style="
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
    
    <button id="btnCancelarProv" style="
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
        <strong>💡 Agregar a la Lista Actual:</strong> Los nuevos proveedores se sumarán a los existentes, manteniendo todos los datos actuales.
      </p>
      <p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">
        <strong>⚠️ Reemplazar Todo:</strong> Se eliminarán todos los proveedores actuales y se cargarán solo los nuevos.
      </p>
    </div>
  `;
  
  modal.appendChild(contenido);
  document.body.appendChild(modal);
  
  // Event listeners para los botones
  document.getElementById('btnAgregarProv').onclick = () => {
    importarProveedoresAgregando(nuevosProveedores);
    document.body.removeChild(modal);
  };
  
  document.getElementById('btnReemplazarProv').onclick = () => {
    if (confirm('⚠️ ¿Está seguro de que desea reemplazar TODOS los proveedores actuales? Esta acción no se puede deshacer.')) {
      importarProveedoresReemplazando(nuevosProveedores);
      document.body.removeChild(modal);
    }
  };
  
  document.getElementById('btnCancelarProv').onclick = () => {
    document.body.removeChild(modal);
  };
  
  // Cerrar modal al hacer clic fuera
  modal.onclick = (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  };
}

// Función para importar proveedores agregando a la lista actual
function importarProveedoresAgregando(nuevosProveedores) {
  const proveedoresActuales = [...proveedores];
  let proveedoresAgregados = 0;
  let proveedoresActualizados = 0;
  let proveedoresDuplicados = 0;
  
  nuevosProveedores.forEach(nuevoProveedor => {
    // Verificar si el proveedor ya existe (por nombre y apellido)
    const proveedorExistente = proveedoresActuales.find(p => 
      p.nombre === nuevoProveedor.nombre && p.apellido === nuevoProveedor.apellido
    );
    
    if (proveedorExistente) {
      // Proveedor duplicado - preguntar si actualizar
      if (confirm(`El proveedor "${nuevoProveedor.nombre} ${nuevoProveedor.apellido}" ya existe.\n\n¿Desea actualizarlo con los nuevos datos?`)) {
        // Actualizar proveedor existente
        Object.assign(proveedorExistente, nuevoProveedor);
        proveedoresActualizados++;
      } else {
        proveedoresDuplicados++;
      }
    } else {
      // Proveedor nuevo - agregarlo
      proveedoresActuales.push(nuevoProveedor);
      proveedoresAgregados++;
    }
  });
  
  // Actualizar la lista principal
  proveedores = proveedoresActuales;
  localStorage.setItem("proveedores", JSON.stringify(proveedores));
  cargarProveedores();
  
  // Mostrar resumen de la importación
  mostrarResumenImportacionProveedores(proveedoresAgregados, proveedoresActualizados, proveedoresDuplicados);
}

// Función para importar proveedores reemplazando todo
function importarProveedoresReemplazando(nuevosProveedores) {
  proveedores = [...nuevosProveedores];
  localStorage.setItem("proveedores", JSON.stringify(proveedores));
  cargarProveedores();
  
  alert(`📥 Proveedores reemplazados exitosamente.\n\nSe importaron ${nuevosProveedores.length} proveedores.`);
}

// Función para mostrar resumen de la importación de proveedores
function mostrarResumenImportacionProveedores(agregados, actualizados, duplicados) {
  let mensaje = `📥 Importación de proveedores completada exitosamente!\n\n`;
  mensaje += `✅ Proveedores agregados: ${agregados}\n`;
  mensaje += `🔄 Proveedores actualizados: ${actualizados}\n`;
  mensaje += `⚠️ Proveedores duplicados (no procesados): ${duplicados}\n\n`;
  mensaje += `Total de proveedores: ${proveedores.length}`;
  
  alert(mensaje);
}

// Volver al menú
function volverMenu() {
  window.location.href = 'menu.html';
}

// Event listeners
document.getElementById("formProveedor").addEventListener('submit', guardarProveedor);

// Inicializar
actualizarFechaHora();
setInterval(actualizarFechaHora, 1000);
cargarProveedores();
