// ================================================
// ===== إعدادات أولية وتحميل البيانات =============
// ================================================

// قراءة المنتجات من localStorage (موحدة مع لوحة التحكم)
let productsArray = [];

function loadProductsFromStorage() {
    const stored = localStorage.getItem('gametek_products');
    if (stored) {
        productsArray = JSON.parse(stored);
    } else {
        // بيانات افتراضية أولية
        productsArray = [
            { id: 1, name: "ASUS ROG Strix RTX 4090", desc: "24GB GDDR6X - OC Edition", price: 85000, oldPrice: null, image: "https://images.pexels.com/photos/2588757/pexels-photo-2588757.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "جديد", badgeColor: "new", category: "كروت الشاشة" },
            { id: 2, name: "Samsung Odyssey G9 49\"", desc: "DQHD 240Hz Curved", price: 47500, oldPrice: 52000, image: "https://images.pexels.com/photos/1029757/pexels-photo-1029757.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "خصم 10%", badgeColor: "sale", category: "شاشات" },
            { id: 3, name: "SteelSeries Arctis Nova Pro", desc: "لاسلكية - ANC", price: 12500, oldPrice: null, image: "https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "الأكثر مبيعاً", badgeColor: "hot", category: "سماعات" },
            { id: 4, name: "Secretlab TITAN Evo 2024", desc: "جلد NEO Hybrid", price: 18500, oldPrice: 21000, image: "https://images.pexels.com/photos/2117937/pexels-photo-2117937.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "خصم", badgeColor: "sale", category: "كراسي" },
            { id: 5, name: "Samsung 990 Pro 2TB", desc: "PCIe 4.0 NVMe - 7450MB/s", price: 7200, oldPrice: null, image: "https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "الأسرع", badgeColor: "hot", category: "هاردات" },
            { id: 6, name: "Corsair MM700 RGB", desc: "Extended 3XL - RGB", price: 2200, oldPrice: 2600, image: "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=600", badge: "RGB", badgeColor: "sale", category: "إكسسوارات" }
        ];
        localStorage.setItem('gametek_products', JSON.stringify(productsArray));
    }
}
loadProductsFromStorage();

// استماع لتحديثات المنتجات من لوحة التحكم
window.addEventListener('productsUpdated', () => {
    loadProductsFromStorage();
    if (typeof renderProducts === 'function') renderProducts();
    if (typeof renderAllProducts === 'function') renderAllProducts();
    if (typeof renderProductDetail === 'function') {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        if (id) renderProductDetail();
    }
    updateWishlistButtons();
});

// ================================================
// ===== إدارة السلة ==============================
// ================================================
let cart = JSON.parse(localStorage.getItem('gametek_cart')) || [];

function saveCart() {
    localStorage.setItem('gametek_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const countSpans = document.querySelectorAll('.cart-count');
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    countSpans.forEach(span => span.textContent = total);
}

function addToCart(productId, quantity = 1) {
    const product = productsArray.find(p => p.id == productId);
    if (!product) return;
    const existing = cart.find(item => item.id == productId);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }
    saveCart();
    showToast(`✅ تمت إضافة "${product.name}" إلى السلة`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id != productId);
    saveCart();
    if (document.getElementById('cart-container')) renderCart();
}

function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id == productId);
    if (item) {
        item.quantity = Math.max(1, newQuantity);
        saveCart();
        if (document.getElementById('cart-container')) renderCart();
    }
}

// ================================================
// ===== إدارة المفضلة ============================
// ================================================
let wishlist = JSON.parse(localStorage.getItem('gametek_wishlist')) || [];

function saveWishlist() {
    localStorage.setItem('gametek_wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

function updateWishlistCount() {
    const countSpans = document.querySelectorAll('.wishlist-count');
    countSpans.forEach(span => span.textContent = wishlist.length);
}

function isInWishlist(productId) {
    return wishlist.includes(parseInt(productId));
}

function toggleWishlist(productId) {
    const product = productsArray.find(p => p.id == productId);
    if (!product) return;
    
    if (isInWishlist(productId)) {
        wishlist = wishlist.filter(id => id != productId);
        showToast(`🗑️ تمت إزالة "${product.name}" من المفضلة`, 'info');
    } else {
        wishlist.push(parseInt(productId));
        showToast(`❤️ تمت إضافة "${product.name}" إلى المفضلة`, 'success');
    }
    saveWishlist();
    updateWishlistButtons();
    if (window.location.pathname.includes('wishlist.html')) renderWishlist();
}

function updateWishlistButtons() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const id = btn.dataset.id;
        if (!id) return;
        const icon = btn.querySelector('i');
        if (!icon) return;
        
        if (isInWishlist(id)) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            btn.classList.add('active');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            btn.classList.remove('active');
        }
    });
}

// ================================================
// ===== نظام الإشعارات (Toast) ===================
// ================================================
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button class="toast-close">&times;</button>
    `;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ================================================
// ===== عرض المنتجات في الصفحة الرئيسية ==========
// ================================================
function renderProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;
    
    const productsToShow = productsArray.slice(0, 12);
    container.innerHTML = productsToShow.map(p => {
        const oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()}</span>` : '';
        const badgeHTML = p.badge ? `<div class="product-badge ${p.badgeColor}">${p.badge}</div>` : '';
        const inWishlist = isInWishlist(p.id);
        
        return `
            <div class="product-card" data-id="${p.id}">
                ${badgeHTML}
                <button class="wishlist-btn ${inWishlist ? 'active' : ''}" data-id="${p.id}" title="${inWishlist ? 'إزالة من المفضلة' : 'أضف للمفضلة'}">
                    <i class="${inWishlist ? 'fas' : 'far'} fa-heart"></i>
                </button>
                <a href="product.html?id=${p.id}">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </a>
                <div class="product-info">
                    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
                    <p class="product-desc">${p.desc}</p>
                    <div class="price">${oldPriceHTML} ${p.price.toLocaleString()} <span>ج.م</span></div>
                    <button class="add-to-cart" data-id="${p.id}">
                        <i class="fas fa-cart-plus"></i> أضف للسلة
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ================================================
// ===== صفحة جميع المنتجات (مع فلترة وبحث) =======
// ================================================
let currentCategory = 'all';
let currentSort = 'default';

function renderAllProducts() {
    const container = document.getElementById('all-products-container');
    if (!container) return;
    
    let filtered = currentCategory === 'all' 
        ? [...productsArray] 
        : productsArray.filter(p => p.category === currentCategory);
    
    if (currentSort === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    }
    
    const countSpan = document.getElementById('product-count');
    if (countSpan) countSpan.textContent = filtered.length;
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="no-products">لا توجد منتجات في هذه الفئة</p>';
        return;
    }
    
    container.innerHTML = filtered.map(p => {
        const oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()}</span>` : '';
        const badgeHTML = p.badge ? `<div class="product-badge ${p.badgeColor}">${p.badge}</div>` : '';
        const inWishlist = isInWishlist(p.id);
        
        return `
            <div class="product-card" data-id="${p.id}">
                ${badgeHTML}
                <button class="wishlist-btn ${inWishlist ? 'active' : ''}" data-id="${p.id}">
                    <i class="${inWishlist ? 'fas' : 'far'} fa-heart"></i>
                </button>
                <a href="product.html?id=${p.id}">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </a>
                <div class="product-info">
                    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
                    <p class="product-desc">${p.desc}</p>
                    <div class="price">${oldPriceHTML} ${p.price.toLocaleString()} <span>ج.م</span></div>
                    <button class="add-to-cart" data-id="${p.id}">
                        <i class="fas fa-cart-plus"></i> أضف للسلة
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function initProductsPage() {
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get('category');
    
    if (categoryParam) {
        currentCategory = decodeURIComponent(categoryParam);
        const activeLink = document.querySelector(`.filter-link[data-category="${currentCategory}"]`);
        if (activeLink) {
            document.querySelectorAll('.filter-link').forEach(l => l.classList.remove('active'));
            activeLink.classList.add('active');
        }
    }
    
    document.querySelectorAll('.filter-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.filter-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            currentCategory = link.dataset.category;
            
            const url = new URL(window.location);
            if (currentCategory === 'all') {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', currentCategory);
            }
            window.history.pushState({}, '', url);
            renderAllProducts();
        });
    });
    
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            currentSort = e.target.value;
            renderAllProducts();
        });
    }
    
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (searchBtn && searchInput) {
        const performSearch = () => {
            const term = searchInput.value.trim().toLowerCase();
            const container = document.getElementById('all-products-container');
            
            if (term === '') {
                renderAllProducts();
                return;
            }
            
            const filtered = productsArray.filter(p => 
                p.name.toLowerCase().includes(term) || 
                p.desc.toLowerCase().includes(term)
            );
            
            document.getElementById('product-count').textContent = filtered.length;
            
            if (filtered.length === 0) {
                container.innerHTML = '<p class="no-products">لا توجد منتجات تطابق البحث</p>';
            } else {
                container.innerHTML = filtered.map(p => {
                    const oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()}</span>` : '';
                    const badgeHTML = p.badge ? `<div class="product-badge ${p.badgeColor}">${p.badge}</div>` : '';
                    const inWishlist = isInWishlist(p.id);
                    
                    return `
                        <div class="product-card">
                            ${badgeHTML}
                            <button class="wishlist-btn ${inWishlist ? 'active' : ''}" data-id="${p.id}">
                                <i class="${inWishlist ? 'fas' : 'far'} fa-heart"></i>
                            </button>
                            <a href="product.html?id=${p.id}">
                                <img src="${p.image}" alt="${p.name}">
                            </a>
                            <div class="product-info">
                                <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
                                <p class="product-desc">${p.desc}</p>
                                <div class="price">${oldPriceHTML} ${p.price.toLocaleString()} <span>ج.م</span></div>
                                <button class="add-to-cart" data-id="${p.id}">
                                    <i class="fas fa-cart-plus"></i> أضف للسلة
                                </button>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        };
        
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }
    
    renderAllProducts();
}

// ================================================
// ===== صفحة تفاصيل المنتج =======================
// ================================================
function renderProductDetail() {
    const container = document.getElementById('product-detail-container');
    if (!container) return;
    
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    const product = productsArray.find(p => p.id == productId);
    
    if (!product) {
        container.innerHTML = '<p>المنتج غير موجود</p>';
        return;
    }
    
    const breadcrumbSpan = document.getElementById('product-name-breadcrumb');
    if (breadcrumbSpan) breadcrumbSpan.textContent = product.name;
    document.title = `${product.name} | جيم تك`;
    
    const oldPriceHTML = product.oldPrice ? `<span class="old-price">${product.oldPrice.toLocaleString()} ج.م</span>` : '';
    const inWishlist = isInWishlist(product.id);
    
    container.innerHTML = `
        <div class="product-gallery">
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-meta">
            <h1>${product.name}</h1>
            <p class="product-category">الفئة: ${product.category}</p>
            <p class="product-description">${product.desc}</p>
            <div class="product-price-large">${oldPriceHTML} ${product.price.toLocaleString()} <span>ج.م</span></div>
            
            <div class="product-actions">
                <div class="quantity-selector">
                    <button class="qty-minus">-</button>
                    <input type="number" id="product-quantity" value="1" min="1" max="10">
                    <button class="qty-plus">+</button>
                </div>
                <button class="btn-primary add-to-cart-detail" data-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> أضف للسلة
                </button>
                <button class="wishlist-btn large ${inWishlist ? 'active' : ''}" data-id="${product.id}">
                    <i class="${inWishlist ? 'fas' : 'far'} fa-heart"></i> 
                    ${inWishlist ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
                </button>
            </div>
            
            <div class="product-features">
                <div><i class="fas fa-truck"></i> توصيل مجاني للطلبات فوق 2000 ج.م</div>
                <div><i class="fas fa-undo-alt"></i> إرجاع خلال 14 يوم</div>
                <div><i class="fas fa-shield-alt"></i> ضمان الوكيل</div>
            </div>
        </div>
    `;
    
    const qtyInput = document.getElementById('product-quantity');
    const minusBtn = document.querySelector('.qty-minus');
    const plusBtn = document.querySelector('.qty-plus');
    const addToCartBtn = document.querySelector('.add-to-cart-detail');
    const wishlistBtn = document.querySelector('.wishlist-btn.large');
    
    if (minusBtn) {
        minusBtn.addEventListener('click', () => {
            qtyInput.value = Math.max(1, parseInt(qtyInput.value) - 1);
        });
    }
    
    if (plusBtn) {
        plusBtn.addEventListener('click', () => {
            qtyInput.value = parseInt(qtyInput.value) + 1;
        });
    }
    
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', (e) => {
            const qty = parseInt(qtyInput.value);
            addToCart(e.currentTarget.dataset.id, qty);
        });
    }
    
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleWishlist(e.currentTarget.dataset.id);
            const newState = isInWishlist(product.id);
            wishlistBtn.innerHTML = `<i class="${newState ? 'fas' : 'far'} fa-heart"></i> ${newState ? 'إزالة من المفضلة' : 'أضف للمفضلة'}`;
            wishlistBtn.classList.toggle('active', newState);
        });
    }
    
    renderRelatedProducts(product.category, product.id);
    renderReviews(product.id);
}

function renderRelatedProducts(category, excludeId) {
    const container = document.getElementById('related-products-container');
    if (!container) return;
    
    const related = productsArray
        .filter(p => p.category === category && p.id != excludeId)
        .slice(0, 4);
    
    if (related.length === 0) {
        const section = document.querySelector('.related-products');
        if (section) section.style.display = 'none';
        return;
    }
    
    container.innerHTML = related.map(p => {
        const oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()}</span>` : '';
        return `
            <div class="product-card">
                <a href="product.html?id=${p.id}">
                    <img src="${p.image}" alt="${p.name}">
                </a>
                <div class="product-info">
                    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
                    <div class="price">${oldPriceHTML} ${p.price.toLocaleString()} <span>ج.م</span></div>
                    <button class="add-to-cart" data-id="${p.id}">
                        <i class="fas fa-cart-plus"></i> أضف للسلة
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ================================================
// ===== نظام التقييمات والمراجعات ================
// ================================================
let reviews = JSON.parse(localStorage.getItem('gametek_reviews')) || {};

function saveReviews() {
    localStorage.setItem('gametek_reviews', JSON.stringify(reviews));
}

function getProductReviews(productId) {
    return reviews[productId] || [];
}

function addReview(productId, rating, comment, userName) {
    if (!reviews[productId]) reviews[productId] = [];
    
    reviews[productId].push({
        id: Date.now(),
        rating: rating,
        comment: comment,
        userName: userName || 'زائر',
        date: new Date().toLocaleDateString('ar-EG')
    });
    
    saveReviews();
    showToast('✅ تم إضافة تقييمك بنجاح', 'success');
    renderReviews(productId);
}

function renderStars(rating) {
    return Array.from({ length: 5 }, (_, i) => 
        `<i class="${i < rating ? 'fas' : 'far'} fa-star"></i>`
    ).join('');
}

function renderReviews(productId) {
    const container = document.getElementById('reviews-container');
    if (!container) return;
    
    const productReviews = getProductReviews(productId);
    const avgRating = productReviews.length > 0 
        ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
        : 0;
    
    container.innerHTML = `
        <div class="reviews-summary">
            <div class="average-rating">
                <span class="rating-number">${avgRating}</span>
                <div class="stars">${renderStars(avgRating)}</div>
                <span class="review-count">(${productReviews.length} تقييم)</span>
            </div>
            <button class="btn-primary" id="write-review-btn">
                <i class="fas fa-pen"></i> كتابة تقييم
            </button>
        </div>
        <div class="reviews-list">
            ${productReviews.length === 0 
                ? '<p class="no-reviews">لا توجد تقييمات بعد. كن أول من يقيم!</p>' 
                : productReviews.slice(-5).reverse().map(r => `
                    <div class="review-item">
                        <div class="review-header">
                            <span class="reviewer-name">${r.userName}</span>
                            <span class="review-date">${r.date}</span>
                        </div>
                        <div class="stars">${renderStars(r.rating)}</div>
                        <p class="review-comment">${r.comment}</p>
                    </div>
                `).join('')
            }
        </div>
    `;
    
    const writeBtn = document.getElementById('write-review-btn');
    if (writeBtn) {
        writeBtn.addEventListener('click', () => openReviewModal(productId));
    }
}

function openReviewModal(productId) {
    const modal = document.createElement('div');
    modal.className = 'modal review-modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>تقييم المنتج</h2>
            <form id="review-form">
                <div class="form-group">
                    <label>اسمك</label>
                    <input type="text" id="reviewer-name" placeholder="أدخل اسمك (اختياري)">
                </div>
                <div class="form-group">
                    <label>تقييمك</label>
                    <div class="rating-input">
                        ${[5,4,3,2,1].map(n => `
                            <input type="radio" name="rating" value="${n}" id="star${n}">
                            <label for="star${n}"><i class="far fa-star"></i></label>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label>تعليقك</label>
                    <textarea id="review-comment" rows="4" required placeholder="اكتب رأيك عن المنتج..."></textarea>
                </div>
                <button type="submit" class="btn-primary btn-block">إرسال التقييم</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeBtn = modal.querySelector('.close');
    closeBtn.onclick = () => modal.remove();
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
    
    const stars = modal.querySelectorAll('.rating-input input');
    stars.forEach(star => {
        star.addEventListener('change', (e) => {
            const value = parseInt(e.target.value);
            stars.forEach((s, i) => {
                const label = s.nextElementSibling.querySelector('i');
                if (5 - i <= value) {
                    label.classList.remove('far');
                    label.classList.add('fas');
                } else {
                    label.classList.remove('fas');
                    label.classList.add('far');
                }
            });
        });
    });
    
    const form = modal.querySelector('#review-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const ratingInput = modal.querySelector('input[name="rating"]:checked');
        if (!ratingInput) {
            alert('الرجاء اختيار تقييم');
            return;
        }
        
        const comment = modal.querySelector('#review-comment').value.trim();
        if (!comment) {
            alert('الرجاء كتابة تعليق');
            return;
        }
        
        const userName = modal.querySelector('#reviewer-name').value.trim();
        addReview(productId, parseInt(ratingInput.value), comment, userName);
        modal.remove();
    });
}

// ================================================
// ===== صفحة المفضلة =============================
// ================================================
function renderWishlist() {
    const container = document.getElementById('wishlist-container');
    if (!container) return;
    
    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="far fa-heart"></i>
                <h2>قائمة المفضلة فارغة</h2>
                <p>استكشف منتجاتنا وأضف ما يعجبك إلى المفضلة</p>
                <a href="products.html" class="btn-primary">تصفح المنتجات</a>
            </div>
        `;
        return;
    }
    
    const wishlistProducts = productsArray.filter(p => wishlist.includes(p.id));
    
    container.innerHTML = `
        <div class="wishlist-grid">
            ${wishlistProducts.map(p => {
                const oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()}</span>` : '';
                return `
                    <div class="product-card">
                        <button class="wishlist-btn active" data-id="${p.id}" title="إزالة من المفضلة">
                            <i class="fas fa-heart"></i>
                        </button>
                        <a href="product.html?id=${p.id}">
                            <img src="${p.image}" alt="${p.name}">
                        </a>
                        <div class="product-info">
                            <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
                            <div class="price">${oldPriceHTML} ${p.price.toLocaleString()} <span>ج.م</span></div>
                            <div class="product-actions">
                                <button class="add-to-cart" data-id="${p.id}">
                                    <i class="fas fa-cart-plus"></i> أضف للسلة
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
        <div class="wishlist-actions">
            <button class="btn-outline" id="clear-wishlist">
                <i class="fas fa-trash"></i> تفريغ المفضلة
            </button>
        </div>
    `;
    
    const clearBtn = document.getElementById('clear-wishlist');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من تفريغ قائمة المفضلة؟')) {
                wishlist = [];
                saveWishlist();
                renderWishlist();
            }
        });
    }
}

// ================================================
// ===== صفحة السلة ===============================
// ================================================
function renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h2>السلة فارغة</h2>
                <p>لم تقم بإضافة أي منتجات بعد</p>
                <a href="index.html" class="btn-primary">تصفح المنتجات</a>
            </div>
        `;
        return;
    }
    
    let subtotal = 0;
    const itemsHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        return `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">${item.price.toLocaleString()} ج.م</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-decrease" data-id="${item.id}">-</button>
                    <input type="number" value="${item.quantity}" min="1" class="cart-qty-input" data-id="${item.id}">
                    <button class="qty-increase" data-id="${item.id}">+</button>
                </div>
                <div class="cart-item-total">${itemTotal.toLocaleString()} ج.م</div>
                <button class="remove-item" data-id="${item.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
    
    const shipping = subtotal >= 2000 ? 0 : 60;
    const total = subtotal + shipping;
    
    container.innerHTML = `
        <div class="cart-items-container">
            <div class="cart-header">
                <span>المنتج</span>
                <span>السعر</span>
                <span>الكمية</span>
                <span>الإجمالي</span>
                <span></span>
            </div>
            ${itemsHTML}
        </div>
        <div class="cart-summary">
            <h3>ملخص الطلب</h3>
            <div class="summary-row">
                <span>المجموع الفرعي:</span>
                <span>${subtotal.toLocaleString()} ج.م</span>
            </div>
            <div class="summary-row">
                <span>الشحن:</span>
                <span>${shipping === 0 ? 'مجاني' : shipping + ' ج.م'}</span>
            </div>
            <div class="summary-row total">
                <span>الإجمالي:</span>
                <span>${total.toLocaleString()} ج.م</span>
            </div>
            <a href="checkout.html" class="btn-primary btn-block">
                <i class="fas fa-credit-card"></i> إتمام الشراء
            </a>
            <button class="btn-outline btn-block" id="clear-cart">
                <i class="fas fa-trash"></i> تفريغ السلة
            </button>
        </div>
    `;
    
    document.querySelectorAll('.qty-decrease').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const item = cart.find(i => i.id == id);
            if (item) updateQuantity(id, item.quantity - 1);
        });
    });
    
    document.querySelectorAll('.qty-increase').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const item = cart.find(i => i.id == id);
            if (item) updateQuantity(id, item.quantity + 1);
        });
    });
    
    document.querySelectorAll('.cart-qty-input').forEach(input => {
        input.addEventListener('change', (e) => {
            updateQuantity(e.target.dataset.id, parseInt(e.target.value));
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });
    
    const clearCartBtn = document.getElementById('clear-cart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من تفريغ السلة؟')) {
                cart = [];
                saveCart();
                renderCart();
            }
        });
    }
}

// ================================================
// ===== صفحة إتمام الشراء ========================
// ================================================
function renderCheckout() {
    const itemsContainer = document.getElementById('checkout-items');
    if (!itemsContainer) return;
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    let subtotal = 0;
    itemsContainer.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        return `
            <div class="checkout-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>${itemTotal.toLocaleString()} ج.م</span>
            </div>
        `;
    }).join('');
    
    const shipping = subtotal >= 2000 ? 0 : 60;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `${subtotal.toLocaleString()} ج.م`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'مجاني' : `${shipping} ج.م`;
    document.getElementById('total').textContent = `${total.toLocaleString()} ج.م`;
    
    const form = document.getElementById('checkout-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const order = {
                id: Date.now(),
                customer: document.querySelector('input[placeholder*="الاسم"]')?.value || 'عميل',
                phone: document.querySelector('input[placeholder*="الهاتف"]')?.value || '—',
                email: document.querySelector('input[type="email"]')?.value || '—',
                address: document.querySelector('textarea')?.value || '—',
                paymentMethod: document.querySelector('input[name="payment"]:checked')?.value || 'cod',
                items: cart.map(i => ({ 
                    name: i.name, 
                    price: i.price, 
                    quantity: i.quantity 
                })),
                total: total,
                date: new Date().toLocaleDateString('ar-EG'),
                status: 'قيد المعالجة'
            };
            
            let orders = JSON.parse(localStorage.getItem('gametek_orders')) || [];
            orders.push(order);
            localStorage.setItem('gametek_orders', JSON.stringify(orders));
            
            cart = [];
            saveCart();
            
            showToast('✅ تم تقديم الطلب بنجاح! شكراً لثقتك', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        });
    }
}

// ================================================
// ===== صفحة تسجيل الدخول ========================
// ================================================
function initAuthTabs() {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');
    
    if (!tabs.length) return;
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            forms.forEach(f => f.classList.remove('active'));
            document.getElementById(`${target}-form`).classList.add('active');
        });
    });
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('تم تسجيل الدخول بنجاح!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('تم إنشاء الحساب بنجاح!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
}

// ================================================
// ===== قائمة الهاتف =============================
// ================================================
function initMobileMenu() {
    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    const navList = document.querySelector('.nav-list');
    
    if (!toggleBtn || !navList) return;
    
    toggleBtn.addEventListener('click', () => {
        navList.classList.toggle('active');
        const icon = toggleBtn.querySelector('i');
        if (navList.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    navList.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navList.classList.remove('active');
            const icon = toggleBtn.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });
}

// ================================================
// ===== نموذج التواصل ============================
// ================================================
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('✅ تم إرسال رسالتك بنجاح! سنتواصل معك قريباً', 'success');
        form.reset();
    });
}

// ================================================
// ===== الأسئلة الشائعة (FAQ) ====================
// ================================================
function initFaq() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });
}

// ================================================
// ===== التهيئة الرئيسية =========================
// ================================================
document.addEventListener('DOMContentLoaded', () => {
    // تحديث العدادات
    updateCartCount();
    updateWishlistCount();
    
    // تحميل الصفحات حسب المحتوى
    if (document.getElementById('products-container')) renderProducts();
    if (document.getElementById('product-detail-container')) renderProductDetail();
    if (document.getElementById('cart-container')) renderCart();
    if (document.getElementById('checkout-items')) renderCheckout();
    if (document.getElementById('wishlist-container')) renderWishlist();
    if (document.querySelector('.auth-container')) initAuthTabs();
    if (document.getElementById('all-products-container')) initProductsPage();
    if (document.querySelector('.contact-grid')) initContactForm();
    if (document.querySelector('.faq-container')) initFaq();
    
    initMobileMenu();
    
    // Event Delegation للأزرار الديناميكية
    document.body.addEventListener('click', (e) => {
        // زر أضف للسلة
        const addToCartBtn = e.target.closest('.add-to-cart');
        if (addToCartBtn && !addToCartBtn.classList.contains('add-to-cart-detail')) {
            e.preventDefault();
            const id = addToCartBtn.dataset.id;
            if (id) addToCart(id);
        }
        
        // زر المفضلة
        const wishlistBtn = e.target.closest('.wishlist-btn');
        if (wishlistBtn && !wishlistBtn.classList.contains('large')) {
            e.preventDefault();
            e.stopPropagation();
            const id = wishlistBtn.dataset.id;
            if (id) toggleWishlist(id);
        }
    });
    
    // تأثير التمرير للهيدر
    const header = document.querySelector('.main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
                header.style.backdropFilter = 'blur(12px)';
                header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.05)';
            } else {
                header.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
                header.style.backdropFilter = 'blur(12px)';
                header.style.boxShadow = 'none';
            }
        });
    }
});
// ===== تفعيل البحث العام في الهيدر =====
function initGlobalSearch() {
    const searchInput = document.getElementById('global-search-input');
    const searchBtn = document.getElementById('global-search-btn');
    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
        const term = searchInput.value.trim();
        if (term) {
            window.location.href = `products.html?search=${encodeURIComponent(term)}`;
        }
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}

// استدعها داخل DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // ... باقي الاستدعاءات ...
    initGlobalSearch();
});