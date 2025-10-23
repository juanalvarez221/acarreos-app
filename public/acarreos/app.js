// ===== VARIABLES GLOBALES =====
let clientes = JSON.parse(localStorage.getItem('clientes')) || [];
let facturas = JSON.parse(localStorage.getItem('facturas')) || [];
let pagos = JSON.parse(localStorage.getItem('pagos')) || [];
let siguienteIdCliente = parseInt(localStorage.getItem('siguienteIdCliente')) || 1;
let siguienteIdFactura = parseInt(localStorage.getItem('siguienteIdFactura')) || 1;
let siguienteIdPago = parseInt(localStorage.getItem('siguienteIdPago')) || 1;

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeaderButtons();
  initActionCards();
  initModal();
  guardarDatos();
  actualizarEstadisticas();
});

function initNav() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      cambiarVista(view);
    });
  });
}

function initHeaderButtons() {
  const btnNotificaciones = document.getElementById('btnNotificaciones');
  const btnConfig = document.getElementById('btnConfig');
  if (btnNotificaciones) {
    btnNotificaciones.addEventListener('click', () => {
      mostrarToast('Sin notificaciones nuevas', 'info');
    });
  }
  if (btnConfig) {
    btnConfig.addEventListener('click', () => {
      mostrarToast('Configuración próximamente', 'info');
    });
  }
}

function initActionCards() {
  const nuevoCliente = document.getElementById('actionNuevoCliente');
  const nuevaFactura = document.getElementById('actionNuevaFactura');
  const registrarPago = document.getElementById('actionRegistrarPago');
  const verDashboard = document.getElementById('actionDashboard');
  const btnNuevoCliente = document.getElementById('btnNuevoCliente');
  const btnNuevaFactura = document.getElementById('btnNuevaFactura');

  if (nuevoCliente) nuevoCliente.addEventListener('click', () => mostrarModalCliente());
  if (nuevaFactura) nuevaFactura.addEventListener('click', () => mostrarModalFactura());
  if (registrarPago) registrarPago.addEventListener('click', () => mostrarModalPago());
  if (verDashboard) verDashboard.addEventListener('click', () => cambiarVista('dashboard'));
  if (btnNuevoCliente) btnNuevoCliente.addEventListener('click', () => mostrarModalCliente());
  if (btnNuevaFactura) btnNuevaFactura.addEventListener('click', () => mostrarModalFactura());
}

function initModal() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');
  if (overlay) overlay.addEventListener('click', cerrarModal);
  if (closeBtn) closeBtn.addEventListener('click', cerrarModal);
}

// ===== NAVEGACIÓN =====
function cambiarVista(vista) {
  // Ocultar todas las vistas
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));

  // Mostrar vista seleccionada
  const viewEl = document.getElementById(vista);
  if (viewEl) viewEl.classList.add('active');

  // Activar nav correspondiente
  const navBtn = document.querySelector(`.nav-item[data-view="${vista}"]`);
  if (navBtn) navBtn.classList.add('active');

  // Cargar datos específicos
  if (vista === 'clientes') cargarClientes();
  if (vista === 'facturas') cargarFacturas();
  if (vista === 'dashboard') cargarDashboard();
}

// ===== MODALES =====
function mostrarModalCliente(cliente = null) {
  document.getElementById('modalTitle').textContent = cliente ? 'Editar Cliente' : 'Nuevo Cliente';
  document.getElementById('modalBody').innerHTML = `
    <form id="formCliente">
      <div class="form-group">
        <label class="form-label">Nombre Completo *</label>
        <input type="text" class="form-input" name="nombre" value="${cliente ? cliente.nombre : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">NIT *</label>
        <input type="text" class="form-input" name="nit" value="${cliente ? cliente.nit : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Dirección *</label>
        <input type="text" class="form-input" name="direccion" value="${cliente ? cliente.direccion : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Ciudad *</label>
        <input type="text" class="form-input" name="ciudad" value="${cliente ? cliente.ciudad : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Teléfono *</label>
        <input type="tel" class="form-input" name="telefono" value="${cliente ? cliente.telefono : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" class="form-input" name="email" value="${cliente ? cliente.email : ''}">
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="btnCancelarCliente">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar</button>
      </div>
    </form>
  `;
  document.getElementById('modal').classList.add('active');

  document.getElementById('btnCancelarCliente').addEventListener('click', cerrarModal);
  document.getElementById('formCliente').addEventListener('submit', (e) => guardarCliente(e, cliente ? cliente.id : null));
}

function mostrarModalFactura(factura = null) {
  const ultimoNumero = facturas.length > 0 ? Math.max(...facturas.map((f) => parseInt(f.numero) || 0)) : 0;
  const siguienteNumero = ultimoNumero + 1;

  document.getElementById('modalTitle').textContent = factura ? 'Editar Factura' : 'Nueva Factura';
  document.getElementById('modalBody').innerHTML = `
    <form id="formFactura">
      <div class="form-group">
        <label class="form-label">Número de Factura *</label>
        <input type="number" class="form-input" name="numero" value="${factura ? factura.numero : siguienteNumero}" required>
        <small style="color: #64748b;">Último número: ${ultimoNumero}</small>
      </div>
      <div class="form-group">
        <label class="form-label">Cliente *</label>
        <select class="form-select" name="clienteId" required>
          <option value="">Seleccionar cliente</option>
          ${clientes
            .map(
              (c) => `<option value="${c.id}" ${factura && factura.clienteId == c.id ? 'selected' : ''}>${c.nombre}</option>`
            )
            .join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Fecha *</label>
        <input type="date" class="form-input" name="fecha" value="${
          factura ? factura.fecha : new Date().toISOString().split('T')[0]
        }" required>
      </div>
      <div class="form-group">
        <label class="form-label">Detalles de Viajes</label>
        <div id="viajesContainer">
          ${
            factura && factura.viajes
              ? factura.viajes
                  .map(
                    (viaje) => `
            <div class="viaje-item" style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:end;">
              <div style="flex:1;">
                <label class="form-label">Descripción</label>
                <input type="text" class="form-input" name="descripcionViaje" value="${viaje.descripcion}" placeholder="Ej: Viaje de acarreo">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Valor Unitario</label>
                <input type="number" class="form-input" name="valorUnitario" step="0.01" min="0" value="${viaje.valor}" onchange="calcularTotalViajes()">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Cantidad</label>
                <input type="number" class="form-input" name="cantidadViaje" min="1" value="${viaje.cantidad || 1}" onchange="calcularTotalViajes()">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Total</label>
                <input type="number" class="form-input" name="totalViaje" step="0.01" readonly value="${(
                  viaje.valor * (viaje.cantidad || 1)
                ).toFixed(2)}">
              </div>
              <button type="button" class="btn-icon" onclick="eliminarViaje(this)" title="Eliminar">🗑️</button>
            </div>`
                  )
                  .join('')
              : `
            <div class="viaje-item" style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:end;">
              <div style="flex:1;">
                <label class="form-label">Descripción</label>
                <input type="text" class="form-input" name="descripcionViaje" placeholder="Ej: Viaje de acarreo">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Valor Unitario</label>
                <input type="number" class="form-input" name="valorUnitario" step="0.01" min="0" onchange="calcularTotalViajes()">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Cantidad</label>
                <input type="number" class="form-input" name="cantidadViaje" min="1" value="1" onchange="calcularTotalViajes()">
              </div>
              <div style="flex:0 0 120px;">
                <label class="form-label">Total</label>
                <input type="number" class="form-input" name="totalViaje" step="0.01" readonly value="0.00">
              </div>
              <button type="button" class="btn-icon" onclick="eliminarViaje(this)" title="Eliminar">🗑️</button>
            </div>`
          }
        </div>
        <button type="button" class="btn btn-secondary" id="btnAgregarViaje" style="margin-top: 0.5rem;">+ Agregar Viaje</button>
      </div>
      <div class="form-group">
        <label class="form-label">Total Factura</label>
        <input type="number" class="form-input" name="monto" step="0.01" min="0" value="${
          factura ? factura.monto : ''
        }" readonly style="font-weight: bold; background-color: #f1f5f9;">
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="btnCancelarFactura">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar</button>
      </div>
    </form>
  `;
  document.getElementById('modal').classList.add('active');
  document.getElementById('btnCancelarFactura').addEventListener('click', cerrarModal);
  document.getElementById('btnAgregarViaje').addEventListener('click', agregarViaje);
  document.getElementById('formFactura').addEventListener('submit', (e) => guardarFactura(e, factura ? factura.id : null));
  calcularTotalViajes();
}

function mostrarModalPago(facturaId = null) {
  document.getElementById('modalTitle').textContent = 'Registrar Pago';
  document.getElementById('modalBody').innerHTML = `
    <form id="formPago">
      <div class="form-group">
        <label class="form-label">Factura *</label>
        <select class="form-select" name="facturaId" required>
          <option value="">Seleccionar factura</option>
          ${facturas
            .filter((f) => f.estado !== 'pagada')
            .map((f) => {
              const cliente = clientes.find((c) => c.id === f.clienteId);
              const totalPagado = pagos.filter((p) => p.facturaId === f.id).reduce((sum, p) => sum + p.monto, 0);
              const pendiente = f.monto - totalPagado;
              return `<option value="${f.id}" ${facturaId == f.id ? 'selected' : ''}>#${
                f.numero || f.id
              } - ${cliente ? cliente.nombre : 'Cliente'} - Pendiente: $${pendiente.toLocaleString('es-CO')}</option>`;
            })
            .join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Fecha *</label>
        <input type="date" class="form-input" name="fecha" value="${new Date().toISOString().split('T')[0]}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Monto *</label>
        <input type="number" class="form-input" name="monto" step="0.01" min="0" required>
      </div>
      <div class="form-group">
        <label class="form-label">Método de Pago *</label>
        <select class="form-select" name="metodo" required>
          <option value="">Seleccionar método</option>
          <option value="Efectivo">Efectivo</option>
          <option value="Transferencia">Transferencia</option>
          <option value="Cheque">Cheque</option>
          <option value="Tarjeta">Tarjeta</option>
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" id="btnCancelarPago">Cancelar</button>
        <button type="submit" class="btn btn-primary">Registrar</button>
      </div>
    </form>
  `;
  document.getElementById('modal').classList.add('active');
  document.getElementById('btnCancelarPago').addEventListener('click', cerrarModal);
  document.getElementById('formPago').addEventListener('submit', guardarPago);
}

function cerrarModal() {
  document.getElementById('modal').classList.remove('active');
}

// ===== GUARDAR DATOS =====
function guardarCliente(event, id = null) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  const cliente = {
    id: id || siguienteIdCliente++,
    nombre: String(data.get('nombre') || '').trim(),
    nit: String(data.get('nit') || '').trim(),
    direccion: String(data.get('direccion') || '').trim(),
    ciudad: String(data.get('ciudad') || '').trim(),
    telefono: String(data.get('telefono') || '').trim(),
    email: String(data.get('email') || '').trim(),
    fechaCreacion: new Date().toISOString(),
  };

  if (!cliente.nombre || !cliente.nit || !cliente.direccion || !cliente.ciudad || !cliente.telefono) {
    mostrarToast('Por favor completa los campos requeridos', 'error');
    return;
  }

  if (id) {
    const index = clientes.findIndex((c) => c.id == id);
    if (index !== -1) clientes[index] = cliente;
    mostrarToast('Cliente actualizado correctamente', 'success');
  } else {
    clientes.push(cliente);
    mostrarToast('Cliente creado correctamente', 'success');
  }

  guardarDatos();
  cerrarModal();
  if (document.getElementById('clientes').classList.contains('active')) cargarClientes();
  actualizarEstadisticas();
}

function guardarFactura(event, id = null) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  // Recopilar viajes
  const viajes = [];
  const viajesItems = document.querySelectorAll('.viaje-item');
  viajesItems.forEach((item) => {
    const descripcion = String(item.querySelector('[name="descripcionViaje"]').value || '').trim();
    const valor = parseFloat(item.querySelector('[name="valorUnitario"]').value) || 0;
    const cantidad = parseInt(item.querySelector('[name="cantidadViaje"]').value) || 1;

    if (descripcion && valor > 0) {
      viajes.push({ descripcion, valor, cantidad, total: valor * cantidad });
    }
  });

  const numero = parseInt(data.get('numero'));
  const clienteId = parseInt(data.get('clienteId'));
  const fecha = data.get('fecha');
  const monto = parseFloat(data.get('monto')) || 0;

  if (!numero || !clienteId || !fecha) {
    mostrarToast('Completa número, cliente y fecha', 'error');
    return;
  }

  const factura = {
    id: id || siguienteIdFactura++,
    numero,
    clienteId,
    fecha,
    viajes,
    monto,
    estado: 'pendiente',
    fechaCreacion: new Date().toISOString(),
  };

  if (id) {
    const index = facturas.findIndex((f) => f.id == id);
    if (index !== -1) facturas[index] = factura;
    mostrarToast('Factura actualizada correctamente', 'success');
  } else {
    facturas.push(factura);
    mostrarToast('Factura creada correctamente', 'success');
  }

  guardarDatos();
  cerrarModal();
  if (document.getElementById('facturas').classList.contains('active')) cargarFacturas();
  if (document.getElementById('dashboard').classList.contains('active')) cargarDashboard();
  actualizarEstadisticas();
}

function guardarPago(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  const facturaId = parseInt(data.get('facturaId'));
  const fecha = data.get('fecha');
  const monto = parseFloat(data.get('monto')) || 0;
  const metodo = data.get('metodo');

  if (!facturaId || !fecha || !metodo || monto <= 0) {
    mostrarToast('Completa todos los campos y un monto válido', 'error');
    return;
  }

  const factura = facturas.find((f) => f.id === facturaId);
  if (!factura) {
    mostrarToast('Factura no encontrada', 'error');
    return;
  }

  const totalPagado = pagos.filter((p) => p.facturaId === facturaId).reduce((sum, p) => sum + p.monto, 0);
  const pendiente = factura.monto - totalPagado;
  if (monto > pendiente) {
    mostrarToast(`El pago excede el saldo pendiente ($${pendiente.toLocaleString('es-CO')})`, 'error');
    return;
  }

  const pago = {
    id: siguienteIdPago++,
    facturaId,
    fecha,
    monto,
    metodo,
    fechaCreacion: new Date().toISOString(),
  };

  pagos.push(pago);

  // Actualizar estado de la factura
  actualizarEstadoFactura(facturaId);

  mostrarToast('Pago registrado correctamente', 'success');
  guardarDatos();
  cerrarModal();
  if (document.getElementById('facturas').classList.contains('active')) cargarFacturas();
  if (document.getElementById('dashboard').classList.contains('active')) cargarDashboard();
  actualizarEstadisticas();
}

// ===== CARGAR DATOS =====
function guardarDatos() {
  localStorage.setItem('clientes', JSON.stringify(clientes));
  localStorage.setItem('facturas', JSON.stringify(facturas));
  localStorage.setItem('pagos', JSON.stringify(pagos));
  localStorage.setItem('siguienteIdCliente', String(siguienteIdCliente));
  localStorage.setItem('siguienteIdFactura', String(siguienteIdFactura));
  localStorage.setItem('siguienteIdPago', String(siguienteIdPago));
}

function cargarClientes() {
  const container = document.getElementById('listaClientes');
  if (!container) return;

  if (clientes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">👥</div>
        <div class="empty-title">No hay clientes</div>
        <div class="empty-text">Agrega tu primer cliente</div>
      </div>
    `;
    return;
  }

  container.innerHTML = clientes
    .map(
      (cliente) => `
      <div class="card">
        <div class="card-header">
          <div class="card-title">${cliente.nombre}</div>
          <div class="card-actions">
            <button class="btn-icon" onclick='mostrarModalCliente(${JSON.stringify(cliente).replace(/"/g, '&quot;')})' title="Editar">✏️</button>
            <button class="btn-icon" onclick="eliminarCliente(${cliente.id})" title="Eliminar">🗑️</button>
          </div>
        </div>
        <div>🆔 NIT: ${cliente.nit || 'Sin NIT'}</div>
        <div>📞 ${cliente.telefono || 'Sin teléfono'}</div>
        <div>📧 ${cliente.email || 'Sin email'}</div>
        <div>📍 ${cliente.direccion || 'Sin dirección'}</div>
        <div>🏙️ ${cliente.ciudad || 'Sin ciudad'}</div>
      </div>
    `
    )
    .join('');
}

function cargarFacturas() {
  const container = document.getElementById('listaFacturas');
  if (!container) return;

  if (facturas.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-title">No hay facturas</div>
        <div class="empty-text">Crea tu primera factura</div>
      </div>
    `;
    return;
  }

  container.innerHTML = facturas
    .map((factura) => {
      const cliente = clientes.find((c) => c.id === factura.clienteId);
      const totalPagado = pagos.filter((p) => p.facturaId === factura.id).reduce((sum, p) => sum + p.monto, 0);
      const pendiente = factura.monto - totalPagado;

      return `
        <div class="card">
          <div class="card-header">
            <div class="card-title">#${factura.numero || factura.id} - ${cliente ? cliente.nombre : 'Cliente'}</div>
            <div class="card-actions">
              <button class="btn-icon" onclick="mostrarModalPago(${factura.id})" title="Pago">💰</button>
              <button class="btn-icon" onclick="generarPDF(${factura.id})" title="PDF">📄</button>
              <button class="btn-icon" onclick="eliminarFactura(${factura.id})" title="Eliminar">🗑️</button>
            </div>
          </div>
          <div>📅 ${new Date(factura.fecha).toLocaleDateString('es-CO')}</div>
          <div>💰 $${factura.monto.toLocaleString('es-CO')}</div>
          <div>💳 $${totalPagado.toLocaleString('es-CO')} pagado</div>
          <div>⏳ $${pendiente.toLocaleString('es-CO')} pendiente</div>
          <div>📊 Estado: ${factura.estado}</div>
          ${factura.viajes ? `<div>🚚 ${factura.viajes.length} viaje(s)</div>` : ''}
        </div>
      `;
    })
    .join('');
}

function cargarDashboard() {
  const totalFacturado = facturas.reduce((sum, f) => sum + (f.monto || 0), 0);
  const totalPagado = pagos.reduce((sum, p) => sum + (p.monto || 0), 0);
  const totalPendiente = totalFacturado - totalPagado;
  const facturasPendientes = facturas.filter((f) => f.estado !== 'pagada').length;

  const elFacturado = document.getElementById('totalFacturado');
  const elCobrado = document.getElementById('totalCobrado');
  const elPendiente = document.getElementById('totalPendienteDashboard');
  const elPendientes = document.getElementById('facturasPendientes');

  if (elFacturado) elFacturado.textContent = `$${totalFacturado.toLocaleString('es-CO')}`;
  if (elCobrado) elCobrado.textContent = `$${totalPagado.toLocaleString('es-CO')}`;
  if (elPendiente) elPendiente.textContent = `$${totalPendiente.toLocaleString('es-CO')}`;
  if (elPendientes) elPendientes.textContent = String(facturasPendientes);
}

function actualizarEstadisticas() {
  const totalFacturado = facturas.reduce((sum, f) => sum + (f.monto || 0), 0);
  const totalPagado = pagos.reduce((sum, p) => sum + (p.monto || 0), 0);
  const totalPendiente = totalFacturado - totalPagado;

  const elClientes = document.getElementById('totalClientes');
  const elFacturas = document.getElementById('totalFacturas');
  const elPendiente = document.getElementById('totalPendiente');

  if (elClientes) elClientes.textContent = String(clientes.length);
  if (elFacturas) elFacturas.textContent = String(facturas.length);
  if (elPendiente) elPendiente.textContent = `$${totalPendiente.toLocaleString('es-CO')}`;
}

// ===== FUNCIONES AUXILIARES =====
function actualizarEstadoFactura(facturaId) {
  const factura = facturas.find((f) => f.id === facturaId);
  if (!factura) return;

  const totalPagado = pagos.filter((p) => p.facturaId === facturaId).reduce((sum, p) => sum + p.monto, 0);

  if (totalPagado >= factura.monto) {
    factura.estado = 'pagada';
  } else if (totalPagado > 0) {
    factura.estado = 'parcial';
  } else {
    factura.estado = 'pendiente';
  }
}

function eliminarCliente(id) {
  if (confirm('¿Estás seguro de eliminar este cliente?')) {
    clientes = clientes.filter((c) => c.id !== id);
    guardarDatos();
    cargarClientes();
    actualizarEstadisticas();
    mostrarToast('Cliente eliminado', 'success');
  }
}

function eliminarFactura(id) {
  if (confirm('¿Estás seguro de eliminar esta factura?')) {
    facturas = facturas.filter((f) => f.id !== id);
    pagos = pagos.filter((p) => p.facturaId !== id);
    guardarDatos();
    cargarFacturas();
    actualizarEstadisticas();
    mostrarToast('Factura eliminada', 'success');
  }
}

// ===== FUNCIONES DE VIAJES =====
function agregarViaje() {
  const container = document.getElementById('viajesContainer');
  if (!container) return;
  const nuevoViaje = document.createElement('div');
  nuevoViaje.className = 'viaje-item';
  nuevoViaje.style.cssText = 'display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:end;';
  nuevoViaje.innerHTML = `
    <div style="flex:1;">
      <label class="form-label">Descripción</label>
      <input type="text" class="form-input" name="descripcionViaje" placeholder="Ej: Viaje de acarreo">
    </div>
    <div style="flex:0 0 120px;">
      <label class="form-label">Valor Unitario</label>
      <input type="number" class="form-input" name="valorUnitario" step="0.01" min="0" onchange="calcularTotalViajes()">
    </div>
    <div style="flex:0 0 120px;">
      <label class="form-label">Cantidad</label>
      <input type="number" class="form-input" name="cantidadViaje" min="1" value="1" onchange="calcularTotalViajes()">
    </div>
    <div style="flex:0 0 120px;">
      <label class="form-label">Total</label>
      <input type="number" class="form-input" name="totalViaje" step="0.01" readonly value="0.00">
    </div>
    <button type="button" class="btn-icon" onclick="eliminarViaje(this)" title="Eliminar">🗑️</button>
  `;
  container.appendChild(nuevoViaje);
}

function eliminarViaje(boton) {
  const item = boton.closest('.viaje-item');
  if (item) item.remove();
  calcularTotalViajes();
}

function calcularTotalViajes() {
  let total = 0;
  const viajesItems = document.querySelectorAll('.viaje-item');

  viajesItems.forEach((item) => {
    const valor = parseFloat(item.querySelector('[name="valorUnitario"]').value) || 0;
    const cantidad = parseInt(item.querySelector('[name="cantidadViaje"]').value) || 1;
    const totalViaje = valor * cantidad;

    const totalInput = item.querySelector('[name="totalViaje"]');
    if (totalInput) totalInput.value = totalViaje.toFixed(2);
    total += totalViaje;
  });

  const montoInput = document.querySelector('[name="monto"]');
  if (montoInput) montoInput.value = total.toFixed(2);
}

function generarPDF(id) {
  const factura = facturas.find((f) => f.id === id);
  if (!factura) return;
  const cliente = clientes.find((c) => c.id === factura.clienteId);
  const totalPagado = pagos.filter((p) => p.facturaId === id).reduce((sum, p) => sum + p.monto, 0);
  const pendiente = factura.monto - totalPagado;

  // Crear HTML para el PDF (descarga como HTML)
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Cuenta de Cobro #${factura.numero || factura.id}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
        .company-info { font-size: 18px; font-weight: bold; color: #2563eb; margin-bottom: 10px; }
        .document-title { font-size: 24px; font-weight: bold; margin: 20px 0; }
        .info-section { margin: 20px 0; }
        .info-row { display: flex; margin: 8px 0; }
        .info-label { font-weight: bold; width: 150px; }
        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .table th { background-color: #f5f5f5; font-weight: bold; }
        .total-section { margin-top: 30px; text-align: right; }
        .total-row { margin: 5px 0; font-size: 16px; }
        .total-final { font-size: 18px; font-weight: bold; border-top: 2px solid #2563eb; padding-top: 10px; }
        .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature-box { text-align: center; width: 200px; }
        .signature-line { border-bottom: 1px solid #000; height: 50px; margin-bottom: 10px; }
        .disclaimer { font-size: 12px; margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-left: 4px solid #2563eb; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">🚚 ACARREOS ANGEL</div>
        <div>Servicios Profesionales de Acarreo</div>
      </div>

      <div class="document-title">CUENTA DE COBRO</div>

      <div class="info-section">
        <div class="info-row"><span class="info-label">Número:</span><span>#${factura.numero || factura.id}</span></div>
        <div class="info-row"><span class="info-label">Fecha:</span><span>${new Date(factura.fecha).toLocaleDateString('es-CO')}</span></div>
      </div>

      <div class="info-section">
        <h3>Información del Cliente</h3>
        <div class="info-row"><span class="info-label">Nombre:</span><span>${cliente ? cliente.nombre : 'Cliente'}</span></div>
        <div class="info-row"><span class="info-label">NIT:</span><span>${cliente ? cliente.nit : 'N/A'}</span></div>
        <div class="info-row"><span class="info-label">Dirección:</span><span>${cliente ? cliente.direccion : 'N/A'}</span></div>
        <div class="info-row"><span class="info-label">Ciudad:</span><span>${cliente ? cliente.ciudad : 'N/A'}</span></div>
        <div class="info-row"><span class="info-label">Teléfono:</span><span>${cliente ? cliente.telefono : 'N/A'}</span></div>
      </div>

      <div class="info-section">
        <h3>Detalle de Servicios</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Descripción</th>
              <th>Cantidad</th>
              <th>Valor Unitario</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${
              factura.viajes && factura.viajes.length
                ? factura.viajes
                    .map(
                      (v) => `
              <tr>
                <td>${v.descripcion}</td>
                <td>${v.cantidad}</td>
                <td>$${v.valor.toLocaleString('es-CO')}</td>
                <td>$${v.total.toLocaleString('es-CO')}</td>
              </tr>`
                    )
                    .join('')
                : `
              <tr>
                <td>Servicio de acarreo</td>
                <td>1</td>
                <td>$${factura.monto.toLocaleString('es-CO')}</td>
                <td>$${factura.monto.toLocaleString('es-CO')}</td>
              </tr>`
            }
          </tbody>
        </table>
      </div>

      <div class="total-section">
        <div class="total-row">Subtotal: $${factura.monto.toLocaleString('es-CO')}</div>
        <div class="total-row">Pagado: $${totalPagado.toLocaleString('es-CO')}</div>
        <div class="total-row total-final">Saldo Pendiente: $${pendiente.toLocaleString('es-CO')}</div>
      </div>

      <div class="signature-section">
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>Firma Cliente</div>
        </div>
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>Firma Prestador</div>
        </div>
      </div>

      <div class="disclaimer">
        <strong>INFORMACIÓN IMPORTANTE:</strong><br>
        FAVOR CONSIGNAR A LA CUENTA AHORROS BANCOLOMBIA N° 230-000443-42<br>
        DOCUMENTO EQUIVALENTE ADQUISICIONES A PERSONAS NATURALES NO COMERCIANTES NO RESPONSABLES DE IVA<br>
        DANDO CUMPLIMIENTO AL DECRETO 2231. EN SU ARTICULO 9 MANIFIESTO BAJO LA GRAVEDAD DE JURAMENTO QUE DURANTE EL AÑO 2024 NO TOMARE COSTOS Y GASTOS RENTA. POR LO TANTO, APLICAR EL ARTICULO 383 ET.
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cuenta_cobro_${factura.numero || factura.id}.html`;
  a.click();
  URL.revokeObjectURL(url);

  mostrarToast('Cuenta de cobro generada', 'success');
}

function mostrarToast(mensaje, tipo = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.innerHTML = `
    <div class="toast-content">
      <span class="toast-icon">${tipo === 'success' ? '✅' : tipo === 'error' ? '❌' : 'ℹ️'}</span>
      <span class="toast-message">${mensaje}</span>
    </div>
    <button class="toast-close" aria-label="Cerrar" onclick="this.parentElement.remove()">✕</button>
  `;

  document.getElementById('toast-container').appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
