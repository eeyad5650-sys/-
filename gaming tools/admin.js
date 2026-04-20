// ===== إعداد البيانات الأولية =====
let products = JSON.parse(localStorage.getItem('gametek_products')) || [];
let orders = JSON.parse(localStorage.getItem('gametek_orders')) || [];

// منتجات افتراضية لو المصفوفة فاضية
if (products.length === 0) {
    products = [
        { id: 1, name: "ASUS ROG Strix RTX 4090", desc: "24GB GDDR6X - OC Edition", price: 85000, oldPrice: null, image: "https://images.pexels.com/photos/2588757/pexels-photo-2588757.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "جديد", badgeColor: "new", category: "كروت الشاشة" },
        { id: 2, name: "Samsung Odyssey G9 49\"", desc: "DQHD 240Hz Curved", price: 47500, oldPrice: 52000, image: "https://images.pexels.com/photos/1029757/pexels-photo-1029757.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "خصم 10%", badgeColor: "sale", category: "شاشات" },
        { id: 3, name: "SteelSeries Arctis Nova Pro", desc: "لاسلكية - ANC - بطارية مزدوجة", price: 12500, oldPrice: null, image: "https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "الأكثر مبيعاً", badgeColor: "hot", category: "سماعات" },
        { id: 4, name: "Secretlab TITAN Evo 2024", desc: "جلد NEO Hybrid Leatherette", price: 18500, oldPrice: 21000, image: "https://images.pexels.com/photos/2117937/pexels-photo-2117937.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "خصم", badgeColor: "sale", category: "كراسي" }
    ];
    saveProducts();
}

function saveProducts() {
    localStorage.setItem('gametek_products', JSON.stringify(products));
    window.dispatchEvent(new Event('productsUpdated'));
}

function saveOrders() {
    localStorage.setItem('gametek_orders', JSON.stringify(orders));
}

// ===== التنقل بين الأقسام =====
const navItems = document.querySelectorAll('.nav-item[data-section]');
const contentArea = document.getElementById('content-area');
const sectionTitle = document.getElementById('section-title');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const section = item.dataset.section;
        sectionTitle.textContent = item.textContent.trim();
        loadSection(section);
    });
});

function loadSection(section) {
    switch(section) {
        case 'dashboard': renderDashboard(); break;
        case 'products': renderProductsTable(); break;
        case 'orders': renderOrdersTable(); break;
        case 'settings': renderSettings(); break;
    }
}

// ===== القسم الرئيسي (Dashboard) =====
function renderDashboard() {
    const totalProducts = products.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const uniqueCustomers = new Set(orders.map(o => o.email)).size;
    
    contentArea.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <i class="fas fa-box"></i>
                <div class="stat-info">
                    <h3>إجمالي المنتجات</h3>
                    <span class="number">${totalProducts}</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-shopping-cart"></i>
                <div class="stat-info">
                    <h3>إجمالي الطلبات</h3>
                    <span class="number">${totalOrders}</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-money-bill-wave"></i>
                <div class="stat-info">
                    <h3>الإيرادات</h3>
                    <span class="number">${totalRevenue.toLocaleString()} ج.م</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-users"></i>
                <div class="stat-info">
                    <h3>العملاء</h3>
                    <span class="number">${uniqueCustomers}</span>
                </div>
            </div>
        </div>
        <div style="background: var(--card-bg); border-radius: 20px; padding: 25px; border: 1px solid var(--border-color); margin-top: 20px;">
            <h3 style="margin-bottom: 20px;">📌 آخر الطلبات</h3>
            ${renderRecentOrders()}
        </div>
    `;
}

function renderRecentOrders() {
    const recent = orders.slice(-5).reverse();
    if (recent.length === 0) return '<p style="color: var(--text-gray);">لا توجد طلبات بعد.</p>';
    return `
        <table class="data-table">
            <thead><tr><th>رقم الطلب</th><th>العميل</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
            <tbody>
                ${recent.map(o => `
                    <tr>
                        <td>#${o.id}</td>
                        <td>${o.customer || '—'}</td>
                        <td>${o.date || '—'}</td>
                        <td>${(o.total || 0).toLocaleString()} ج.م</td>
                        <td>${o.status || 'قيد المعالجة'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ===== إدارة المنتجات =====
function renderProductsTable() {
    contentArea.innerHTML = `
        <div class="section-header">
            <h2>📦 قائمة المنتجات</h2>
            <button class="btn-primary" id="add-product-btn"><i class="fas fa-plus"></i> إضافة منتج جديد</button>
        </div>
        <table class="data-table">
            <thead>
                <tr><th>الصورة</th><th>الاسم</th><th>الفئة</th><th>السعر</th><th>الشارة</th><th>إجراءات</th></tr>
            </thead>
            <tbody id="products-table-body">
                ${products.map(p => `
                    <tr>
                        <td><img src="${p.image}" alt="${p.name}" loading="lazy"></td>
                        <td>${p.name}</td>
                        <td>${p.category}</td>
                        <td>${p.price.toLocaleString()} ج.م</td>
                        <td>${p.badge || '—'}</td>
                        <td class="actions-cell">
                            <button class="btn-edit" data-id="${p.id}" title="تعديل"><i class="fas fa-edit"></i></button>
                            <button class="btn-danger" data-id="${p.id}" title="حذف"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    document.getElementById('add-product-btn').addEventListener('click', () => openProductModal());
    document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', () => openProductModal(btn.dataset.id)));
    document.querySelectorAll('.btn-danger').forEach(btn => btn.addEventListener('click', () => deleteProduct(btn.dataset.id)));
}

// ===== المودال وإدارة المنتج =====
let editingId = null;
const modal = document.getElementById('product-modal');
const closeBtn = document.querySelector('.close');

function openProductModal(id = null) {
    editingId = id;
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('product-form');
    form.reset();
    document.getElementById('image-preview').innerHTML = '';
    
    if (id) {
        const product = products.find(p => p.id == id);
        if (product) {
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-desc').value = product.desc;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-old-price').value = product.oldPrice || '';
            document.getElementById('product-image').value = product.image;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-badge').value = product.badge || '';
            document.getElementById('product-badge-color').value = product.badgeColor || 'new';
            modalTitle.textContent = '✏️ تعديل المنتج';
            updateImagePreview(product.image);
        }
    } else {
        document.getElementById('product-id').value = '';
        modalTitle.textContent = '➕ إضافة منتج جديد';
        // صورة افتراضية توضيحية
        const defaultImg = 'https://images.pexels.com/photos/2588757/pexels-photo-2588757.jpeg?auto=compress&cs=tinysrgb&w=600';
        document.getElementById('product-image').value = defaultImg;
        updateImagePreview(defaultImg);
    }
    modal.style.display = 'flex';
}

function updateImagePreview(url) {
    const preview = document.getElementById('image-preview');
    if (url) {
        preview.innerHTML = `<img src="${url}" alt="معاينة الصورة" style="max-width:100%; max-height:150px; border-radius:12px; border:1px solid var(--border-color); padding:5px; background:#1E293B;">`;
    } else {
        preview.innerHTML = '<p style="color: var(--text-gray);">🔍 ستظهر معاينة الصورة هنا</p>';
    }
}

// ربط معاينة الصورة
document.addEventListener('DOMContentLoaded', () => {
    const imgInput = document.getElementById('product-image');
    if (imgInput) {
        imgInput.addEventListener('input', (e) => updateImagePreview(e.target.value));
    }
});

function closeModal() {
    modal.style.display = 'none';
    editingId = null;
}

closeBtn.onclick = closeModal;
window.onclick = (e) => { if (e.target === modal) closeModal(); };

document.getElementById('product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const idField = document.getElementById('product-id');
    const productData = {
        id: idField.value ? parseInt(idField.value) : Date.now(),
        name: document.getElementById('product-name').value.trim(),
        desc: document.getElementById('product-desc').value.trim(),
        price: parseFloat(document.getElementById('product-price').value),
        oldPrice: document.getElementById('product-old-price').value ? parseFloat(document.getElementById('product-old-price').value) : null,
        image: document.getElementById('product-image').value.trim(),
        category: document.getElementById('product-category').value,
        badge: document.getElementById('product-badge').value.trim() || null,
        badgeColor: document.getElementById('product-badge-color').value
    };

    if (!productData.name || !productData.price || !productData.image) {
        alert('❌ الرجاء ملء الحقول المطلوبة (الاسم، السعر، الصورة)');
        return;
    }

    if (idField.value) {
        const index = products.findIndex(p => p.id == idField.value);
        if (index !== -1) products[index] = productData;
    } else {
        products.push(productData);
    }
    
    saveProducts();
    closeModal();
    loadSection('products');
    alert(`✅ تم ${idField.value ? 'تحديث' : 'إضافة'} المنتج بنجاح!`);
});

function deleteProduct(id) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذا المنتج؟')) {
        products = products.filter(p => p.id != id);
        saveProducts();
        loadSection('products');
        alert('🗑️ تم حذف المنتج.');
    }
}

// ===== إدارة الطلبات =====
function renderOrdersTable() {
    if (orders.length === 0) {
        contentArea.innerHTML = `<div class="section-header"><h2>📋 قائمة الطلبات</h2></div><p style="color: var(--text-gray); text-align:center; padding:40px;">لا توجد طلبات حتى الآن.</p>`;
        return;
    }
    contentArea.innerHTML = `
        <div class="section-header"><h2>📋 قائمة الطلبات</h2></div>
        <table class="data-table">
            <thead><tr><th>رقم الطلب</th><th>العميل</th><th>الهاتف</th><th>الإجمالي</th><th>التاريخ</th><th>الحالة</th><th>عرض</th></tr></thead>
            <tbody>
                ${orders.map(o => `
                    <tr>
                        <td>#${o.id}</td>
                        <td>${o.customer || '—'}</td>
                        <td>${o.phone || '—'}</td>
                        <td>${(o.total || 0).toLocaleString()} ج.م</td>
                        <td>${o.date || '—'}</td>
                        <td>
                            <select class="order-status" data-id="${o.id}">
                                <option ${o.status === 'قيد المعالجة' ? 'selected' : ''}>قيد المعالجة</option>
                                <option ${o.status === 'تم الشحن' ? 'selected' : ''}>تم الشحن</option>
                                <option ${o.status === 'مكتمل' ? 'selected' : ''}>مكتمل</option>
                                <option ${o.status === 'ملغي' ? 'selected' : ''}>ملغي</option>
                            </select>
                        </td>
                        <td><button class="btn-primary btn-sm view-order" data-id="${o.id}"><i class="fas fa-eye"></i></button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    document.querySelectorAll('.order-status').forEach(select => {
        select.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            const order = orders.find(o => o.id == id);
            if (order) { order.status = e.target.value; saveOrders(); }
        });
    });
    document.querySelectorAll('.view-order').forEach(btn => {
        btn.addEventListener('click', () => viewOrderDetails(btn.dataset.id));
    });
}

const orderModal = document.getElementById('order-modal');
function viewOrderDetails(id) {
    const order = orders.find(o => o.id == id);
    if (!order) return;
    const itemsHtml = order.items ? order.items.map(i => `<li>${i.name} × ${i.quantity} = ${(i.price * i.quantity).toLocaleString()} ج.م</li>`).join('') : '<li>لا توجد منتجات مسجلة</li>';
    document.getElementById('order-details-content').innerHTML = `
        <p><strong>👤 العميل:</strong> ${order.customer || '—'}</p>
        <p><strong>📞 الهاتف:</strong> ${order.phone || '—'}</p>
        <p><strong>📧 البريد:</strong> ${order.email || '—'}</p>
        <p><strong>📍 العنوان:</strong> ${order.address || '—'}</p>
        <p><strong>💳 الدفع:</strong> ${order.paymentMethod || '—'}</p>
        <p><strong>📅 التاريخ:</strong> ${order.date || '—'}</p>
        <h4>🛒 المنتجات:</h4>
        <ul>${itemsHtml}</ul>
        <p><strong>💰 الإجمالي:</strong> ${(order.total || 0).toLocaleString()} ج.م</p>
    `;
    orderModal.style.display = 'flex';
}
orderModal.querySelector('.close').onclick = () => orderModal.style.display = 'none';
window.onclick = (e) => { if (e.target === orderModal) orderModal.style.display = 'none'; };

// ===== الإعدادات =====
function renderSettings() {
    contentArea.innerHTML = `
        <div class="settings-section">
            <h3>⚙️ إعدادات المتجر</h3>
            <div class="form-group">
                <label>الحد الأدنى للشحن المجاني (ج.م)</label>
                <input type="number" id="free-shipping-limit" value="2000">
            </div>
            <div class="form-group">
                <label>تكلفة الشحن (ج.م)</label>
                <input type="number" id="shipping-cost" value="60">
            </div>
            <button class="btn-primary" id="save-settings">حفظ الإعدادات</button>
        </div>
        <div class="settings-section">
            <h3>📁 نسخ احتياطي</h3>
            <button class="btn-primary" id="export-data"><i class="fas fa-download"></i> تصدير المنتجات (JSON)</button>
            <button class="btn-primary" id="import-data"><i class="fas fa-upload"></i> استيراد المنتجات</button>
            <input type="file" id="import-file" accept=".json" style="display:none;">
        </div>
    `;
    document.getElementById('save-settings').addEventListener('click', () => {
        localStorage.setItem('freeShippingLimit', document.getElementById('free-shipping-limit').value);
        localStorage.setItem('shippingCost', document.getElementById('shipping-cost').value);
        alert('✅ تم حفظ الإعدادات');
    });
    document.getElementById('export-data').addEventListener('click', () => {
        const dataStr = JSON.stringify(products, null, 2);
        const blob = new Blob([dataStr], {type: 'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'gametek_products_backup.json';
        a.click();
    });
    document.getElementById('import-data').addEventListener('click', () => {
        document.getElementById('import-file').click();
    });
    document.getElementById('import-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const imported = JSON.parse(e.target.result);
                    if (Array.isArray(imported)) {
                        products = imported;
                        saveProducts();
                        alert('✅ تم استيراد المنتجات بنجاح');
                        loadSection('products');
                    } else { alert('❌ الملف ليس قائمة منتجات صالحة'); }
                } catch { alert('❌ فشل قراءة الملف'); }
            };
            reader.readAsText(file);
        }
    });
}

// ===== بدء التشغيل والحماية =====
document.addEventListener('DOMContentLoaded', () => {
    // تحقق بسيط من كلمة المرور
    if (!localStorage.getItem('admin_logged_in')) {
        const password = prompt('🔐 أدخل كلمة مرور المدير:');
        if (password !== 'admin123') {
            alert('❌ كلمة مرور غير صحيحة');
            window.location.href = 'index.html';
            return;
        }
        localStorage.setItem('admin_logged_in', 'true');
    }
    
    loadSection('dashboard');

    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('admin_logged_in');
        window.location.href = 'index.html';
    });
});