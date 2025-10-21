// الخرائط التفاعلية للممالك اليمنية
class AncientMap {
    constructor() {
        this.map = null;
        this.kingdomLayers = {};
        this.currentPeriod = 'all';
        this.init();
    }

    init() {
        this.initMap();
        this.addKingdomLayers();
        this.initLegend();
        this.initKingdomInfo();
    }

    // تهيئة الخريطة
    initMap() {
        this.map = L.map('ancient-map', {
            center: [15.5, 47.5],
            zoom: 7,
            minZoom: 6,
            maxZoom: 10,
            zoomControl: false
        });

        // إضافة خريطة الأساس
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 10
        }).addTo(this.map);

        // إضافة تحكم التكبير/التصغير
        L.control.zoom({
            position: 'topright'
        }).addTo(this.map);

        // ضبط حدود الخريطة
        this.map.setMaxBounds([
            [12.0, 42.0],
            [18.5, 52.0]
        ]);
    }

    // إضافة طبقات الممالك
    addKingdomLayers() {
        Object.values(kingdomsData).forEach(kingdom => {
            const layer = this.createKingdomLayer(kingdom);
            this.kingdomLayers[kingdom.id] = layer;
            layer.addTo(this.map);
        });
    }

    // إنشاء طبقة المملكة
    createKingdomLayer(kingdom) {
        const color = kingdom.color || '#8B4513';
        
        const layer = L.polygon(kingdom.coordinates, {
            color: color,
            weight: 2,
            opacity: 0.8,
            fillOpacity: 0.3,
            className: `kingdom-layer ${kingdom.id}`
        });

        // إضافة معلومات التلميح
        layer.bindTooltip(`
            <div class="kingdom-tooltip">
                <h4>${kingdom.name}</h4>
                <p>${kingdom.period}</p>
            </div>
        `);

        // إضافة حدث النقر
        layer.on('click', (e) => {
            this.showKingdomInfo(kingdom);
            this.highlightKingdom(kingdom.id);
        });

        // تأثيرات التمرير
        layer.on('mouseover', (e) => {
            layer.setStyle({
                fillOpacity: 0.5,
                weight: 3
            });
        });

        layer.on('mouseout', (e) => {
            if (!this.isKingdomHighlighted(kingdom.id)) {
                layer.setStyle({
                    fillOpacity: 0.3,
                    weight: 2
                });
            }
        });

        return layer;
    }

    // تهيئة مفتاح الخريطة
    initLegend() {
        const legendItems = document.getElementById('legend-items');
        if (!legendItems) return;

        let html = '';
        Object.values(kingdomsData).forEach(kingdom => {
            html += `
                <div class="legend-item" data-kingdom="${kingdom.id}">
                    <div class="legend-color" style="background-color: ${kingdom.color}"></div>
                    <span>${kingdom.name}</span>
                </div>
            `;
        });

        legendItems.innerHTML = html;

        // إضافة أحداث النقر لمفتاح الخريطة
        document.querySelectorAll('.legend-item').forEach(item => {
            item.addEventListener('click', () => {
                const kingdomId = item.dataset.kingdom;
                const kingdom = kingdomsData[kingdomId];
                if (kingdom) {
                    this.showKingdomInfo(kingdom);
                    this.highlightKingdom(kingdomId);
                    this.flyToKingdom(kingdom);
                }
            });
        });
    }

    // تهيئة قسم معلومات المملكة
    initKingdomInfo() {
        // تم التهيئة في showKingdomInfo
    }

    // عرض معلومات المملكة
    showKingdomInfo(kingdom) {
        const kingdomInfo = document.getElementById('kingdom-info');
        if (!kingdomInfo) return;

        const html = `
            <div class="kingdom-detail-view">
                <div class="kingdom-header">
                    <h3>${kingdom.name} <small>${kingdom.ancientName}</small></h3>
                    <span class="kingdom-period">${kingdom.period}</span>
                </div>
                
                <div class="kingdom-content">
                    <div class="kingdom-section">
                        <h4>المعلومات الأساسية</h4>
                        <div class="info-grid">
                            <div class="info-item">
                                <strong>العاصمة:</strong>
                                <span>${kingdom.capital}</span>
                            </div>
                            <div class="info-item">
                                <strong>اللغة:</strong>
                                <span>${kingdom.language}</span>
                            </div>
                            <div class="info-item">
                                <strong>الخط:</strong>
                                <span>${kingdom.script}</span>
                            </div>
                            <div class="info-item">
                                <strong>الدين:</strong>
                                <span>${kingdom.religion}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="kingdom-section">
                        <h4>الحكام البارزين</h4>
                        <div class="rulers-list">
                            ${kingdom.rulers.map(ruler => `
                                <span class="ruler-tag">${ruler}</span>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="kingdom-section">
                        <h4>الخصائص المميزة</h4>
                        <ul class="characteristics-list">
                            ${kingdom.characteristics.map(char => `
                                <li>${char}</li>
                            `).join('')}
                        </ul>
                    </div>
                    
                    <div class="kingdom-section">
                        <h4>الإنجازات</h4>
                        <ul class="achievements-list">
                            ${kingdom.achievements.map(achievement => `
                                <li>${achievement}</li>
                            `).join('')}
                        </ul>
                    </div>
                    
                    ${openAIManager.isReady() ? `
                    <div class="kingdom-section">
                        <h4>التحليل المتقدم</h4>
                        <button class="ancient-button primary" onclick="window.ancientMap.analyzeKingdomWithAI('${kingdom.id}')">
                            <span class="btn-icon">🤖</span>
                            تحليل بالذكاء الاصطناعي
                        </button>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;

        kingdomInfo.innerHTML = html;

        // إضافة النمط المطلوب
        this.addKingdomInfoStyles();
    }

    // إضافة أنماط قسم المعلومات
    addKingdomInfoStyles() {
        const styleId = 'kingdom-info-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .kingdom-detail-view {
                animation: fadeIn 0.5s ease-in;
            }
            
            .kingdom-header {
                background: linear-gradient(135deg, var(--primary-gold) 0%, var(--secondary-bronze) 100%);
                color: white;
                padding: 1.5rem;
                border-radius: 10px 10px 0 0;
                margin: -2rem -2rem 1.5rem -2rem;
            }
            
            .kingdom-header h3 {
                margin: 0 0 0.5rem 0;
                font-size: 1.5rem;
            }
            
            .kingdom-header h3 small {
                font-size: 1rem;
                opacity: 0.9;
            }
            
            .kingdom-period {
                background: rgba(255,255,255,0.2);
                padding: 0.3rem 0.8rem;
                border-radius: 15px;
                font-size: 0.9rem;
            }
            
            .kingdom-content {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }
            
            .kingdom-section h4 {
                color: var(--ancient-brown);
                margin-bottom: 0.8rem;
                padding-bottom: 0.3rem;
                border-bottom: 2px solid var(--primary-gold);
            }
            
            .info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0.8rem;
            }
            
            .info-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.5rem;
                background: var(--parchment);
                border-radius: 5px;
            }
            
            .info-item strong {
                color: var(--ancient-brown);
            }
            
            .rulers-list {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .ruler-tag {
                background: var(--primary-gold);
                color: white;
                padding: 0.3rem 0.8rem;
                border-radius: 15px;
                font-size: 0.9rem;
            }
            
            .characteristics-list, .achievements-list {
                list-style: none;
                padding: 0;
            }
            
            .characteristics-list li, .achievements-list li {
                padding: 0.5rem 0;
                border-bottom: 1px solid var(--parchment);
                position: relative;
                padding-right: 1.5rem;
            }
            
            .characteristics-list li::before, .achievements-list li::before {
                content: '•';
                color: var(--primary-gold);
                position: absolute;
                right: 0;
                font-size: 1.2rem;
            }
        `;

        document.head.appendChild(style);
    }

    // تمييز المملكة
    highlightKingdom(kingdomId) {
        // إعادة تعيين جميع الطبقات
        Object.values(this.kingdomLayers).forEach(layer => {
            layer.setStyle({
                fillOpacity: 0.3,
                weight: 2
            });
        });

        // تمييز الطبقة المحددة
        const highlightedLayer = this.kingdomLayers[kingdomId];
        if (highlightedLayer) {
            highlightedLayer.setStyle({
                fillOpacity: 0.7,
                weight: 4
            });
            highlightedLayer.bringToFront();
        }
    }

    // التحقق إذا كانت المملكة مميزة
    isKingdomHighlighted(kingdomId) {
        const layer = this.kingdomLayers[kingdomId];
        if (!layer) return false;
        
        const style = layer.options;
        return style.fillOpacity === 0.7 && style.weight === 4;
    }

    // الطيران إلى المملكة
    flyToKingdom(kingdom) {
        if (!this.map) return;

        // حساب المركز التقريبي للمملكة
        const coordinates = kingdom.coordinates;
        const center = this.calculateCenter(coordinates);
        
        this.map.flyTo(center, 8, {
            duration: 1.5
        });
    }

    // حساب المركز من الإحداثيات
    calculateCenter(coordinates) {
        let latSum = 0, lngSum = 0;
        coordinates.forEach(coord => {
            latSum += coord[0];
            lngSum += coord[1];
        });
        
        return [
            latSum / coordinates.length,
            lngSum / coordinates.length
        ];
    }

    // تصفية الممالك حسب النوع
    filterKingdoms(filter) {
        Object.entries(this.kingdomLayers).forEach(([id, layer]) => {
            if (filter === 'all' || filter === id) {
                this.map.addLayer(layer);
            } else {
                this.map.removeLayer(layer);
            }
        });
    }

    // تحديث الخريطة للفترة المحددة
    updateMapForPeriod(period) {
        this.currentPeriod = period;
        
        Object.entries(this.kingdomLayers).forEach(([id, layer]) => {
            const kingdom = kingdomsData[id];
            if (this.isKingdomInPeriod(kingdom, period)) {
                this.map.addLayer(layer);
                layer.setStyle({
                    fillOpacity: 0.5,
                    weight: 3
                });
            } else {
                layer.setStyle({
                    fillOpacity: 0.1,
                    weight: 1
                });
            }
        });
    }

    // التحقق إذا كانت المملكة في الفترة المحددة
    isKingdomInPeriod(kingdom, period) {
        // محاكاة بسيطة - في الواقع تحتاج منطق أكثر تعقيداً
        const periodMap = {
            "3000-1200 ق.م": [],
            "1200-800 ق.م": ["saba", "ausan"],
            "800-400 ق.م": ["saba", "main", "qataban", "hadramaut"],
            "400-100 ق.م": ["saba", "qataban", "hadramaut", "himyar"],
            "100 ق.م - 300 م": ["himyar", "saba"],
            "300-525 م": ["himyar"],
            "525-630 م": []
        };

        return periodMap[period]?.includes(kingdom.id) || false;
    }

    // تحليل المملكة باستخدام الذكاء الاصطناعي
    async analyzeKingdomWithAI(kingdomId) {
        if (!openAIManager.isReady()) {
            alert('يجب إدخال مفتاح OpenAI API صالح أولاً');
            return;
        }

        const kingdom = kingdomsData[kingdomId];
        if (!kingdom) return;

        this.showAILoading(kingdomId);

        try {
            const prompt = `
            أنت خبير في التاريخ والآثار اليمنية. قدم تحليلاً شاملاً لمملكة ${kingdom.name} (${kingdom.ancientName}).

            المعلومات الأساسية:
            - الفترة: ${kingdom.period}
            - العاصمة: ${kingdom.capital}
            - الموقع: ${kingdom.territory}
            - اللغة: ${kingdom.language}
            - الخط: ${kingdom.script}
            - الدين: ${kingdom.religion}
            - الاقتصاد: ${kingdom.economy}

            أبرز الحكام: ${kingdom.rulers.join('، ')}
            الإنجازات: ${kingdom.achievements.join('، ')}
            الخصائص: ${kingdom.characteristics.join('، ')}

            اشرح بالتفصيل:
            1. الأهمية التاريخية والحضارية
            2. الإسهامات في تطور المنطقة
            3. النظام السياسي والإداري
            4. العلاقات مع الممالك المجاورة
            5. أسباب الازدهار والانحدار
            6. التأثير على الحضارات اللاحقة

            أجب بطريقة أكاديمية مع التركيز على الدقة التاريخية.
            `;

            const response = await openAIManager.makeOpenAICall(
                "gpt-4",
                [{ role: "user", content: prompt }],
                2000
            );

            const analysis = response.choices[0].message.content;
            this.displayAIAnalysis(kingdomId, analysis);

        } catch (error) {
            console.error('AI Analysis error:', error);
            this.showAIError(kingdomId, error.message);
        }
    }

    // عرض تحميل الذكاء الاصطناعي
    showAILoading(kingdomId) {
        const kingdomInfo = document.getElementById('kingdom-info');
        if (kingdomInfo) {
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-analysis-loading';
            loadingDiv.id = 'ai-analysis-loading';
            loadingDiv.innerHTML = `
                <div class="loading-content">
                    <div class="loading"></div>
                    <p>جاري تحليل المملكة باستخدام الذكاء الاصطناعي...</p>
                </div>
            `;
            kingdomInfo.appendChild(loadingDiv);
        }
    }

    // عرض تحليل الذكاء الاصطناعي
    displayAIAnalysis(kingdomId, analysis) {
        const loadingDiv = document.getElementById('ai-analysis-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }

        const kingdomInfo = document.getElementById('kingdom-info');
        if (kingdomInfo) {
            const analysisDiv = document.createElement('div');
            analysisDiv.className = 'ai-analysis-result';
            analysisDiv.innerHTML = `
                <div class="analysis-header">
                    <h4>تحليل الذكاء الاصطناعي</h4>
                    <button class="analysis-close" onclick="this.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="analysis-content">
                    ${analysis.split('\n').map(paragraph => 
                        paragraph ? `<p>${paragraph}</p>` : ''
                    ).join('')}
                </div>
            `;
            kingdomInfo.appendChild(analysisDiv);
        }
    }

    // عرض خطأ الذكاء الاصطناعي
    showAIError(kingdomId, errorMessage) {
        const loadingDiv = document.getElementById('ai-analysis-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }

        const kingdomInfo = document.getElementById('kingdom-info');
        if (kingdomInfo) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'ai-analysis-error';
            errorDiv.innerHTML = `
                <div class="error-content">
                    <h4>❌ خطأ في التحليل</h4>
                    <p>${errorMessage}</p>
                </div>
            `;
            kingdomInfo.appendChild(errorDiv);
        }
    }

    // تنظيف الموارد
    destroy() {
        if (this.map) {
            this.map.remove();
        }
    }
}

// تهيئة الخريطة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // الانتظار حتى تحميل Leaflet
    setTimeout(() => {
        window.ancientMap = new AncientMap();
    }, 100);
});

// تنظيف الموارد عند إغلاق الصفحة
window.addEventListener('beforeunload', () => {
    if (window.ancientMap) {
        window.ancientMap.destroy();
    }
});