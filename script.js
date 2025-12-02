document.addEventListener('DOMContentLoaded', function() {
    // تعيين التاريخ الحالي كقيمة افتراضية
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('purchaseDate').value = today;
    
    // تحميل المشتريات من localStorage
    let purchases = JSON.parse(localStorage.getItem('purchases')) || [];
    
    // عناصر DOM
    const purchaseForm = document.getElementById('purchaseForm');
    const purchaseList = document.getElementById('purchaseList');
    const totalAmount = document.getElementById('totalAmount');
    const purchaseCount = document.getElementById('purchaseCount');
    const thisMonth = document.getElementById('thisMonth');
    const topCategory = document.getElementById('topCategory');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // تحديث الإحصائيات
    function updateStats() {
        // إجمالي المصروفات
        const total = purchases.reduce((sum, purchase) => sum + parseFloat(purchase.price), 0);
        totalAmount.textContent = total.toFixed(2) + ' جنيه';
        
        // عدد المشتريات
        purchaseCount.textContent = purchases.length;
        
        // مصروفات هذا الشهر
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthPurchases = purchases.filter(purchase => {
            const purchaseDate = new Date(purchase.date);
            return purchaseDate.getMonth() === currentMonth && purchaseDate.getFullYear() === currentYear;
        });
        const monthTotal = monthPurchases.reduce((sum, purchase) => sum + parseFloat(purchase.price), 0);
        thisMonth.textContent = monthTotal.toFixed(2) + ' جنيه';
        
        // أكثر فئة إنفاقاً
        const categoryTotals = {};
        purchases.forEach(purchase => {
            if (categoryTotals[purchase.category]) {
                categoryTotals[purchase.category] += parseFloat(purchase.price);
            } else {
                categoryTotals[purchase.category] = parseFloat(purchase.price);
            }
        });
        
        let maxCategory = '';
        let maxAmount = 0;
        for (const category in categoryTotals) {
            if (categoryTotals[category] > maxAmount) {
                maxAmount = categoryTotals[category];
                maxCategory = category;
            }
        }
        
        const categoryNames = {
            'electronics': 'إلكترونيات',
            'food': 'طعام',
            'clothing': 'ملابس',
            'transport': 'مواصلات',
            'bills': 'فواتير',
            'other': 'أخرى'
        };
        
        topCategory.textContent = maxCategory ? categoryNames[maxCategory] : '-';
    }
    
    // عرض المشتريات
    function renderPurchases(filter = 'all') {
        purchaseList.innerHTML = '';
        
        let filteredPurchases = purchases;
        if (filter !== 'all') {
            filteredPurchases = purchases.filter(purchase => purchase.category === filter);
        }
        
        if (filteredPurchases.length === 0) {
            purchaseList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <h3>لا توجد مشتريات مسجلة بعد</h3>
                    <p>ابدأ بإضافة مشترياتك الأولى</p>
                </div>
            `;
            return;
        }
        
        // ترتيب المشتريات من الأحدث إلى الأقدم
        filteredPurchases.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        filteredPurchases.forEach((purchase, index) => {
            const purchaseDate = new Date(purchase.date);
            const formattedDate = purchaseDate.toLocaleDateString('ar-EG');
            
            const categoryNames = {
                'electronics': 'إلكترونيات',
                'food': 'طعام',
                'clothing': 'ملابس',
                'transport': 'مواصلات',
                'bills': 'فواتير',
                'other': 'أخرى'
            };
            
            const purchaseElement = document.createElement('div');
            purchaseElement.className = 'purchase-item';
            purchaseElement.innerHTML = `
                <div class="purchase-info">
                    <h4>${purchase.name}</h4>
                    <p>${formattedDate}</p>
                    <span class="purchase-category">
                        ${categoryNames[purchase.category]}
                        <span class="category-color ${purchase.category}"></span>
                    </span>
                    ${purchase.notes ? `<p>${purchase.notes}</p>` : ''}
                </div>
                <div class="purchase-details">
                    <div class="purchase-price">${parseFloat(purchase.price).toFixed(2)} جنيه</div>
                    <button class="delete-btn" data-index="${purchase.originalIndex || index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            purchaseList.appendChild(purchaseElement);
        });
        
        // إضافة أحداث لحذف المشتريات
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                purchases.splice(index, 1);
                localStorage.setItem('purchases', JSON.stringify(purchases));
                renderPurchases(filter);
                updateStats();
            });
        });
    }
    
    // إضافة مشتريات جديدة
    purchaseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('itemName').value;
        const price = document.getElementById('itemPrice').value;
        const category = document.getElementById('itemCategory').value;
        const date = document.getElementById('purchaseDate').value;
        const notes = document.getElementById('itemNotes').value;
        
        const newPurchase = {
            name,
            price,
            category,
            date,
            notes
        };
        
        purchases.push(newPurchase);
        localStorage.setItem('purchases', JSON.stringify(purchases));
        
        // إعادة تعيين النموذج
        purchaseForm.reset();
        document.getElementById('purchaseDate').value = today;
        
        // تحديث العرض
        const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        renderPurchases(activeFilter);
        updateStats();
        
        // إظهار رسالة نجاح
        alert('تعيش و تشتري ي عمناا');
    });
    
    // تصفية المشتريات
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            renderPurchases(filter);
        });
    });
    
    // التهيئة الأولية
    updateStats();
    renderPurchases();
});