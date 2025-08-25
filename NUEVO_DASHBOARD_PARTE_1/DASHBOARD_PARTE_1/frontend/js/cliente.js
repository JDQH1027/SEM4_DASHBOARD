document.addEventListener('DOMContentLoaded', function() {
    console.log("Cliente JS loaded");
    
    // *** VERIFICACIÓN DE SESIÓN ***
    let user;
    try {
        user = JSON.parse(localStorage.getItem('user') || 'null');
        if (!user) {
            console.error("No hay sesión activa");
            alert("No hay sesión activa");
            window.location.href = 'index.html';
            return;
        }
        
        if (user.role !== 'cliente') {
            console.error("Rol incorrecto:", user.role);
            alert("No tienes permiso para acceder");
            window.location.href = 'index.html';
            return;
        }
        
        console.log("Sesión válida:", user);
    } catch (e) {
        console.error("Error de sesión:", e);
        alert("Error al verificar sesión");
        window.location.href = 'index.html';
        return;
    }
    
    // *** SISTEMA DE DATOS MEJORADO ***
    const AppData = {
        // Datos predefinidos
        defaultData: {
            products: [
                { id: "prod-01", nombre: "Hamburguesa Clásica", categoria: "Hamburguesas", precio: 15000, stock: 50, imagen: "https://via.placeholder.com/300" },
                { id: "prod-02", nombre: "Papas Fritas", categoria: "Acompañamientos", precio: 5000, stock: 100, imagen: "https://via.placeholder.com/300" }
            ]
        },
        
        // Cargar datos
        load: function(key) {
            try {
                // Cargar datos guardados
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                
                // Si es la primera carga de productos, inicializar con valores predeterminados
                if (key === 'products' && stored.length === 0) {
                    return this.defaultData.products;
                }
                
                return stored;
            } catch (e) {
                console.error(`Error cargando ${key}:`, e);
                return key === 'products' ? this.defaultData.products : [];
            }
        },
        
        // Guardar datos
        save: function(key, data) {
            try {
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                const index = stored.findIndex(item => item.id === data.id);
                
                if (index >= 0) {
                    stored[index] = data;
                } else {
                    stored.push(data);
                }
                
                localStorage.setItem(key, JSON.stringify(stored));
                return true;
            } catch (e) {
                console.error(`Error guardando ${key}:`, e);
                return false;
            }
        },
        
        // Añadir funcionalidad para eliminar
        delete: function(key, id) {
            try {
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                const filtered = stored.filter(item => item.id !== id);
                localStorage.setItem(key, JSON.stringify(filtered));
                return true;
            } catch (e) {
                console.error(`Error eliminando ${key}:`, e);
                return false;
            }
        }
    };
    
    // *** ELEMENTOS DEL DOM ***
    const mainContent = document.getElementById('main-content');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // *** EVENTOS PRINCIPALES ***
    // Navegación
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            loadView(this.dataset.view);
        });
    });
    
    // Cerrar sesión
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });
    
    // *** VISTAS MEJORADAS ***
    // Cargar vista
    function loadView(view) {
        console.log("Cargando vista:", view);
        
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>${view === 'tienda' ? 'Tienda' : (view === 'ordenes' ? 'Mis Órdenes' : 'Dashboard')}</h1>
                <div class="user-info">Usuario: <strong>${user.email}</strong></div>
            </header>
            <div id="view-container" class="view-container"></div>
        `;
        
        const container = document.getElementById('view-container');
        
        if (view === 'tienda') {
            loadStoreView(container);
        } else if (view === 'ordenes') {
            loadOrdersView(container);
        } else if (view === 'dashboard') {
            // Usar la función de dashboard que definimos en client.html
            if (typeof window.loadClientDashboard === 'function') {
                window.loadClientDashboard(container, user);
            } else {
                container.innerHTML = '<div class="card"><p>Dashboard no disponible.</p></div>';
            }
        }
    }
    
    // Vista de Tienda con funcionalidades mejoradas
    function loadStoreView(container) {
        // Estructura básica con buscador
        container.innerHTML = `
            <div class="search-container">
                <input type="text" id="productSearch" class="search-input" placeholder="Buscar productos...">
                <select id="categoryFilter" class="search-filter">
                    <option value="">Todas las categorías</option>
                    <option value="Hamburguesas">Hamburguesas</option>
                    <option value="Acompañamientos">Acompañamientos</option>
                    <option value="Bebidas">Bebidas</option>
                </select>
            </div>
            <div class="store-grid" id="productGrid"></div>
            <div class="cart-container card">
                <h3>Mi Carrito</h3>
                <div id="cartItems"></div>
                <p><strong>Total: $<span id="cartTotal">0</span></strong></p>
                <button id="checkoutBtn" class="btn-new">Finalizar Compra</button>
            </div>
        `;
        
        // Cargar productos
        const products = AppData.load('products');
        console.log("Productos cargados:", products.length);
        
        // Función para renderizar productos filtrados
        function renderProducts(filteredProducts) {
            const productGrid = document.getElementById('productGrid');
            productGrid.innerHTML = filteredProducts.map(p => `
                <div class="product-card card">
                    <img src="${p.imagen}" alt="${p.nombre}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'300\\' height=\\'300\\'%3E%3Crect width=\\'300\\' height=\\'300\\' fill=\\'%23cccccc\\'/%3E%3C/svg%3E'">
                    <h4>${p.nombre}</h4>
                    <p class="price">$${p.precio.toLocaleString()}</p>
                    <p>Disponibles: ${p.stock}</p>
                    <div class="product-controls">
                        <button class="add-to-cart-btn" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
                            ${p.stock <= 0 ? 'Sin Stock' : 'Añadir al Carrito'}
                        </button>
                    </div>
                </div>
            `).join('') || '<p>No se encontraron productos</p>';
            
            // Volver a añadir eventos a los botones
            document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const product = products.find(p => p.id === productId);
                    
                    if (!product || product.stock <= 0) return;
                    
                    const cartItem = cart.find(item => item.id === productId);
                    if (cartItem) {
                        if (cartItem.quantity < product.stock) {
                            cartItem.quantity++;
                        } else {
                            alert('No hay más stock disponible');
                        }
                    } else {
                        cart.push({ id: productId, quantity: 1 });
                    }
                    
                    updateCartView();
                });
            });
        }
        
        // Renderizar todos los productos inicialmente
        renderProducts(products);
        
        // Evento de búsqueda
        const searchInput = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        
        function filterProducts() {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            
            const filtered = products.filter(product => {
                const matchesSearch = product.nombre.toLowerCase().includes(searchTerm) || 
                                     product.id.toLowerCase().includes(searchTerm);
                const matchesCategory = category === '' || product.categoria === category;
                return matchesSearch && matchesCategory;
            });
            
            renderProducts(filtered);
        }
        
        searchInput.addEventListener('input', filterProducts);
        categoryFilter.addEventListener('change', filterProducts);
        
        // Gestión del carrito
        let cart = [];
        
        // Añadir al carrito
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                const product = products.find(p => p.id === productId);
                
                if (!product || product.stock <= 0) return;
                
                const cartItem = cart.find(item => item.id === productId);
                if (cartItem) {
                    if (cartItem.quantity < product.stock) {
                        cartItem.quantity++;
                    } else {
                        alert('No hay más stock disponible');
                    }
                } else {
                    cart.push({ id: productId, quantity: 1 });
                }
                
                updateCartView();
            });
        });
        
        // Finalizar compra
        document.getElementById('checkoutBtn').addEventListener('click', function() {
            if (cart.length === 0) {
                alert('El carrito está vacío');
                return;
            }
            
            // Crear orden
            const orderItems = [];
            let total = 0;
            
            cart.forEach(item => {
                const product = products.find(p => p.id === item.id);
                if (product && product.stock >= item.quantity) {
                    const subtotal = product.precio * item.quantity;
                    total += subtotal;
                    
                    orderItems.push({
                        id: product.id,
                        nombre: product.nombre,
                        precio: product.precio,
                        cantidad: item.quantity,
                        subtotal: subtotal
                    });
                    
                    // Actualizar stock
                    const updatedProduct = {...product};
                    updatedProduct.stock -= item.quantity;
                    AppData.save('products', updatedProduct);
                }
            });
            
            if (orderItems.length === 0) {
                alert('Error al procesar productos');
                return;
            }
            
            // Guardar orden
            const order = {
                id: `order-${Date.now()}`,
                clienteEmail: user.email,
                fecha: new Date().toISOString(),
                items: orderItems,
                total: total,
                creadaPor: user.email
            };
            
            AppData.save('orders', order);
            
            alert('¡Compra realizada con éxito!');
            cart = [];
            updateCartView();
        });
        
        // Actualizar vista del carrito
        function updateCartView() {
            const cartItemsEl = document.getElementById('cartItems');
            const cartTotalEl = document.getElementById('cartTotal');
            
            if (cart.length === 0) {
                cartItemsEl.innerHTML = '<p>El carrito está vacío</p>';
                cartTotalEl.textContent = '0';
                return;
            }
            
            let total = 0;
            cartItemsEl.innerHTML = cart.map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return '';
                
                const itemTotal = product.precio * item.quantity;
                total += itemTotal;
                
                return `
                    <div class="cart-item">
                        <div>
                            <span>${item.quantity} x ${product.nombre}</span>
                            <div class="item-controls">
                                <button class="btn-item-add" data-id="${item.id}">+</button>
                                <button class="btn-item-remove" data-id="${item.id}">-</button>
                            </div>
                        </div>
                        <span>$${itemTotal.toLocaleString()}</span>
                    </div>
                `;
            }).join('');
            
            cartTotalEl.textContent = total.toLocaleString();
            
            // Añadir eventos a los botones de control de cantidad
            cartItemsEl.querySelectorAll('.btn-item-add').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const cartItem = cart.find(item => item.id === productId);
                    const product = products.find(p => p.id === productId);
                    
                    if (cartItem && product && cartItem.quantity < product.stock) {
                        cartItem.quantity++;
                        updateCartView();
                    } else {
                        alert('No hay más stock disponible');
                    }
                });
            });
            
            cartItemsEl.querySelectorAll('.btn-item-remove').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const cartItem = cart.find(item => item.id === productId);
                    
                    if (cartItem) {
                        cartItem.quantity--;
                        if (cartItem.quantity <= 0) {
                            cart = cart.filter(item => item.id !== productId);
                        }
                        updateCartView();
                    }
                });
            });
        }
        
        // Actualizar carrito inicial
        updateCartView();
    }
    
    // Vista de Órdenes mejorada con exportación a PDF
    function loadOrdersView(container) {
        // Cargar órdenes del cliente actual
        const orders = AppData.load('orders').filter(o => o.clienteEmail === user.email);
        console.log("Órdenes cargadas:", orders.length);
        
        if (orders.length === 0) {
            container.innerHTML = '<p>No has realizado ninguna orden todavía.</p>';
            return;
        }
        
        // Estructura con buscador
        container.innerHTML = `
            <div class="search-container">
                <input type="text" id="orderSearch" class="search-input" placeholder="Buscar por ID o productos...">
                <input type="date" id="dateFilter" class="search-filter">
                <button id="clearFilters" class="btn-filter">Limpiar Filtros</button>
            </div>
            <div id="ordersList"></div>
        `;
        
        const ordersList = document.getElementById('ordersList');
        
        // Función para renderizar órdenes filtradas
        function renderOrders(filteredOrders) {
            if (filteredOrders.length === 0) {
                ordersList.innerHTML = '<p>No se encontraron órdenes con esos filtros.</p>';
                return;
            }
            
            ordersList.innerHTML = filteredOrders.map(order => `
                <div class="item-card">
                    <div class="order-details">
                        <strong>Orden #${order.id}</strong><br>
                        <small>Fecha: ${new Date(order.fecha).toLocaleString()}</small>
                        
                        <div class="order-products">
                            <h4>Productos:</h4>
                            <ul>
                                ${order.items.map(item => `
                                    <li>${item.cantidad} x ${item.nombre} - $${(item.precio * item.cantidad).toLocaleString()}</li>
                                `).join('')}
                            </ul>
                            <p><strong>Total: $${order.total.toLocaleString()}</strong></p>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-export-pdf" data-id="${order.id}">Exportar PDF</button>
                        <button class="btn-cancel-order" data-id="${order.id}">Cancelar Orden</button>
                    </div>
                </div>
            `).join('');
            
            // Volver a añadir eventos a los botones
            document.querySelectorAll('.btn-export-pdf').forEach(btn => {
                btn.addEventListener('click', function() {
                    exportOrderToPdf(this.dataset.id);
                });
            });
            
            document.querySelectorAll('.btn-cancel-order').forEach(btn => {
                btn.addEventListener('click', function() {
                    const orderId = this.dataset.id;
                    if (confirm('¿Estás seguro de cancelar esta orden?')) {
                        AppData.delete('orders', orderId);
                        loadOrdersView(container);
                    }
                });
            });
        }
        
        // Renderizar todas las órdenes inicialmente
        renderOrders(orders);
        
        // Eventos de búsqueda
        const orderSearch = document.getElementById('orderSearch');
        const dateFilter = document.getElementById('dateFilter');
        const clearFilters = document.getElementById('clearFilters');
        
        function filterOrders() {
            const searchTerm = orderSearch.value.toLowerCase();
            const dateValue = dateFilter.value ? new Date(dateFilter.value) : null;
            
            const filtered = orders.filter(order => {
                // Filtro por texto (ID u orden)
                const matchesSearch = !searchTerm || 
                                     order.id.toLowerCase().includes(searchTerm) ||
                                     order.items.some(item => item.nombre.toLowerCase().includes(searchTerm));
                
                // Filtro por fecha
                let matchesDate = true;
                if (dateValue) {
                    const orderDate = new Date(order.fecha);
                    matchesDate = orderDate.toDateString() === dateValue.toDateString();
                }
                
                return matchesSearch && matchesDate;
            });
            
            renderOrders(filtered);
        }
        
        orderSearch.addEventListener('input', filterOrders);
        dateFilter.addEventListener('change', filterOrders);
        clearFilters.addEventListener('click', function() {
            orderSearch.value = '';
            dateFilter.value = '';
            renderOrders(orders);
        });
    }
    
    // Función para exportar a PDF
    function exportOrderToPdf(orderId) {
        const order = AppData.load('orders').find(o => o.id === orderId);
        if (!order) return;
        
        try {
            // Verificar si la librería jsPDF está disponible
            if (typeof window.jspdf === 'undefined') {
                // Cargar librería si no está disponible
                const script1 = document.createElement('script');
                script1.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
                document.head.appendChild(script1);
                
                const script2 = document.createElement('script');
                script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js';
                document.head.appendChild(script2);
                
                alert('Preparando PDF... por favor intenta de nuevo en unos segundos.');
                return;
            }
            
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Encabezado
            doc.setFontSize(18);
            doc.text('SuperBurguer - Factura', 105, 15, null, null, 'center');
            
            doc.setFontSize(12);
            doc.text(`Orden: ${order.id}`, 14, 30);
            doc.text(`Cliente: ${order.clienteEmail}`, 14, 38);
            doc.text(`Fecha: ${new Date(order.fecha).toLocaleString()}`, 14, 46);
            
            // Tabla de productos
            doc.autoTable({
                startY: 55,
                head: [['Cantidad', 'Producto', 'Precio Unit.', 'Subtotal']],
                body: order.items.map(item => [
                    item.cantidad,
                    item.nombre,
                    `$${item.precio.toLocaleString()}`,
                    `$${(item.precio * item.cantidad).toLocaleString()}`
                ])
            });
            
            // Total
            const finalY = doc.lastAutoTable.finalY || 150;
            doc.text(`Total: $${order.total.toLocaleString()}`, 14, finalY + 10);
            
            // Guardar PDF
            doc.save(`superburguer-orden-${order.id}.pdf`);
        } catch (e) {
            console.error('Error exportando PDF:', e);
            alert('Error al generar PDF. Verifica que las librerías estén cargadas correctamente.');
        }
    }
    
    // *** INICIALIZACIÓN ***
    // Cargar vista inicial
    loadView('tienda');
    
    // Añadir estilos dinámicos para mejorar la interfaz
    const style = document.createElement('style');
    style.textContent = `
        .item-controls {
            margin-top: 5px;
            display: flex;
            gap: 5px;
        }
        .item-controls button {
            width: 25px;
            height: 25px;
            font-weight: bold;
            cursor: pointer;
        }
        .cart-item {
            padding: 8px 0;
        }
        .btn-cancel-order {
            background-color: #f44336;
            color: white;
            border: none;
            padding: 5px 10px;
            border-radius: 4px;
            cursor: pointer;
        }
        .product-controls {
            margin-top: 10px;
        }
        .search-container {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
        }
        .search-input, .search-filter {
            padding: 10px;
            font-size: 16px;
            border: 1px solid #ccc;
            border-radius: 4px;
            flex: 1;
        }
        .btn-filter {
            padding: 10px 15px;
            font-size: 16px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }
    `;
    document.head.appendChild(style);
    
    // Hacer que AppData sea accesible desde window para que loadClientDashboard pueda usarlo
    window.AppData = AppData;
});
