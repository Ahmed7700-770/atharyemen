// حل سريع لإصلاح مشكلة تغطية الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // طي قسم API تلقائياً بعد 3 ثوان
    setTimeout(() => {
        const apiSection = document.getElementById('api-key-manager');
        if (apiSection) {
            apiSection.classList.remove('expanded');
        }
    }, 3000);
    
    // إضافة زر إغلاق سريع
    const apiHeader = document.getElementById('api-key-header');
    if (apiHeader) {
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '✕';
        closeBtn.className = 'quick-close-btn';
        closeBtn.style.cssText = `
            background: #e74c3c;
            color: white;
            border: none;
            border-radius: 50%;
            width: 25px;
            height: 25px;
            cursor: pointer;
            margin-left: 10px;
            font-size: 14px;
        `;
        closeBtn.onclick = function(e) {
            e.stopPropagation();
            const apiSection = document.getElementById('api-key-manager');
            if (apiSection) {
                apiSection.style.display = 'none';
            }
        };
        
        apiHeader.appendChild(closeBtn);
    }
});