// التطبيق الرئيسي - إدارة الحالة والأحداث العامة
class AncientYemenApp {
    constructor() {
        this.currentKingdom = null;
        this.currentPeriod = null;
        this.isLoading = false;
        this.init();
    }

    init() {
        this.initNavigation();
        this.initEventListeners();
        this.initKingdomsGrid();
        this.displayWelcomeMessage();
    }

    // تهيئة التنقل
    initNavigation() {
        // تنقل سلس
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // زر القائمة المتنقلة
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
            });
        }

        // إغلاق القائمة عند النقر على رابط
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }

    // تهيئة مستمعي الأحداث العامة
    initEventListeners() {
        // إغلاق معاينة الصورة
        const closePreview = document.getElementById('close-preview');
        if (closePreview) {
            closePreview.addEventListener('click', () => {
                const preview = document.getElementById('image-preview');
                preview.style.display = 'none';
            });
        }

        // تحديث قيمة الخط الزمني
        const timelineSlider = document.getElementById('timeline-slider');
        const timelineValue = document.getElementById('timeline-value');

        if (timelineSlider && timelineValue) {
            timelineSlider.addEventListener('input', (e) => {
                const value = e.target.value;
                const period = this.calculatePeriodFromSlider(value);
                timelineValue.textContent = period;
                if (window.ancientMap) {
                    window.ancientMap.updateMapForPeriod(period);
                }
            });
        }

        // تصفية الممالك على الخريطة
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const kingdom = e.target.dataset.kingdom;
                if (window.ancientMap) {
                    window.ancientMap.filterKingdoms(kingdom);
                }
            });
        });

        // تحديث أزرار الترجمة عند تغيير حالة API
        document.addEventListener('DOMContentLoaded', () => {
            this.updateTranslateButtons();
        });
    }

    // تحديث أزرار الترجمة
    updateTranslateButtons() {
        const translateBtn = document.getElementById('translate-btn');
        const analyzeBtn = document.getElementById('analyze-image-btn');
        
        if (translateBtn) {
            translateBtn.disabled = !openAIManager.isReady();
        }
        if (analyzeBtn) {
            analyzeBtn.disabled = !openAIManager.isReady();
        }
    }

    // حساب الفترة من قيمة المنزلق
    calculatePeriodFromSlider(value) {
        const periods = [
            "3000-1200 ق.م",
            "1200-800 ق.م", 
            "800-400 ق.م",
            "400-100 ق.م",
            "100 ق.م - 300 م",
            "300-525 م",
            "525-630 م"
        ];
        
        const index = Math.floor((value / 100) * (periods.length - 1));
        return periods[index];
    }

    // تهيئة شبكة الممالك
    initKingdomsGrid() {
        const grid = document.getElementById('kingdoms-grid');
        if (!grid) return;

        let html = '';
        
        Object.values(kingdomsData).forEach(kingdom => {
            html += `
                <div class="kingdom-card" data-kingdom="${kingdom.id}">
                    <div class="kingdom-header">
                        <h3 class="kingdom-name">${kingdom.name}</h3>
                        <span class="kingdom-period">${kingdom.period}</span>
                    </div>
                    <div class="kingdom-details">
                        <div class="kingdom-detail">
                            <strong>العاصمة:</strong>
                            <span>${kingdom.capital}</span>
                        </div>
                        <div class="kingdom-detail">
                            <strong>اللغة:</strong>
                            <span>${kingdom.language}</span>
                        </div>
                        <div class="kingdom-detail">
                            <strong>الخط:</strong>
                            <span>${kingdom.script}</span>
                        </div>
                        <div class="kingdom-detail">
                            <strong>أبرز الحكام:</strong>
                            <span>${kingdom.rulers.slice(0, 2).join('، ')}</span>
                        </div>
                        <div class="kingdom-detail">
                            <strong>الإنجازات:</strong>
                            <span>${kingdom.achievements[0]}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        grid.innerHTML = html;

        // إضافة مستمعي الأحداث للبطاقات
        document.querySelectorAll('.kingdom-card').forEach(card => {
            card.addEventListener('click', () => {
                const kingdomId = card.dataset.kingdom;
                this.showKingdomDetails(kingdomId);
            });
        });
    }

    // عرض تفاصيل المملكة
    showKingdomDetails(kingdomId) {
        const kingdom = kingdomsData[kingdomId];
        if (!kingdom) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>${kingdom.name} <small>${kingdom.ancientName}</small></h2>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="kingdom-info-grid">
                            <div class="info-section">
                                <h3>المعلومات الأساسية</h3>
                                <div class="info-item">
                                    <strong>الفترة:</strong> ${kingdom.period}
                                </div>
                                <div class="info-item">
                                    <strong>العاصمة:</strong> ${kingdom.capital}
                                </div>
                                <div class="info-item">
                                    <strong>اللغة:</strong> ${kingdom.language}
                                </div>
                                <div class="info-item">
                                    <strong>الخط:</strong> ${kingdom.script}
                                </div>
                                <div class="info-item">
                                    <strong>الدين:</strong> ${kingdom.religion}
                                </div>
                            </div>
                            
                            <div class="info-section">
                                <h3>الحكام</h3>
                                <ul>
                                    ${kingdom.rulers.map(ruler => `<li>${ruler}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="info-section">
                                <h3>الخصائص</h3>
                                <ul>
                                    ${kingdom.characteristics.map(char => `<li>${char}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="info-section">
                                <h3>الإنجازات</h3>
                                <ul>
                                    ${kingdom.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                        <div class="modal-actions">
                            <button class="ancient-button primary" onclick="window.ancientMap.showKingdomInfo(kingdomsData['${kingdomId}'])">
                                عرض على الخريطة
                            </button>
                            ${openAIManager.isReady() ? `
                            <button class="ancient-button secondary" onclick="window.ancientMap.analyzeKingdomWithAI('${kingdomId}')">
                                تحليل بالذكاء الاصطناعي
                            </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // إضافة النمط المطلوب للمودال
        const style = document.createElement('style');
        style.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                padding: 2rem;
            }
            
            .modal-content {
                background: white;
                border-radius: 15px;
                border: 3px solid var(--primary-gold);
                max-width: 800px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
            }
            
            .modal-header {
                background: linear-gradient(135deg, var(--primary-gold) 0%, var(--secondary-bronze) 100%);
                color: white;
                padding: 1.5rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-radius: 12px 12px 0 0;
            }
            
            .modal-header h2 {
                margin: 0;
                font-size: 1.8rem;
            }
            
            .modal-header h2 small {
                font-size: 1.2rem;
                opacity: 0.9;
            }
            
            .modal-close {
                background: none;
                border: none;
                color: white;
                font-size: 2rem;
                cursor: pointer;
                padding: 0;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
            }
            
            .modal-close:hover {
                background: rgba(255,255,255,0.2);
            }
            
            .modal-body {
                padding: 2rem;
            }
            
            .kingdom-info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 2rem;
                margin-bottom: 2rem;
            }
            
            .info-section h3 {
                color: var(--ancient-brown);
                margin-bottom: 1rem;
                padding-bottom: 0.5rem;
                border-bottom: 2px solid var(--primary-gold);
            }
            
            .info-item {
                margin-bottom: 0.8rem;
                display: flex;
                justify-content: space-between;
            }
            
            .info-item strong {
                color: var(--ancient-brown);
            }
            
            .info-section ul {
                list-style: none;
                padding: 0;
            }
            
            .info-section li {
                padding: 0.5rem 0;
                border-bottom: 1px solid var(--parchment);
                position: relative;
                padding-right: 1.5rem;
            }
            
            .info-section li::before {
                content: '•';
                color: var(--primary-gold);
                position: absolute;
                right: 0;
                font-size: 1.2rem;
            }
            
            .modal-actions {
                display: flex;
                gap: 1rem;
                justify-content: center;
                flex-wrap: wrap;
            }
        `;

        document.head.appendChild(style);
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // إضافة مستمعي الأحداث للإغلاق
        const overlay = document.querySelector('.modal-overlay');
        const closeBtn = document.querySelector('.modal-close');

        const closeModal = () => {
            overlay.remove();
            style.remove();
        };

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });

        closeBtn.addEventListener('click', closeModal);

        // إغلاق بالزر Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    // عرض رسالة الترحيب
    displayWelcomeMessage() {
        console.log(`
            🏛️  مرحباً بك في المعرف الأثري لليمن القديم  🏛️
            
            تم تحميل التطبيق بنجاح ويتضمن:
            • مترجم النقوش القديمة
            • محلل الصور الآلي
            • الخرائط التفاعلية
            • المساعد الذكي الآثاري
            • قاعدة بيانات الممالك اليمنية
            
            التطبيق جاهز للاستخدام!
        `);
    }

    // وظائف المساعدة
    showLoading(container) {
        if (container) {
            container.innerHTML = '<div class="loading">جاري المعالجة...</div>';
        }
        this.isLoading = true;
    }

    hideLoading() {
        this.isLoading = false;
    }

    showError(message, container) {
        if (container) {
            container.innerHTML = `<div class="error">${message}</div>`;
        }
    }

    showSuccess(message, container) {
        if (container) {
            container.innerHTML = `<div class="success">${message}</div>`;
        }
    }
}

// وظيفة مساعدة للتمرير إلى القسم
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.ancientApp = new AncientYemenApp();
});

// التعامل مع أخطاء التحميل
window.addEventListener('error', (e) => {
    console.error('حدث خطأ في التطبيق:', e.error);
});