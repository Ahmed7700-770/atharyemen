// مترجم النقوش القديمة مع دعم OpenAI
class TextTranslator {
    constructor() {
        this.currentScript = 'musnad';
        this.isTranslating = false;
        this.init();
    }

    init() {
        this.initEventListeners();
        this.initScriptButtons();
        this.updateTranslateButton();
    }

    // تهيئة مستمعي الأحداث
    initEventListeners() {
        const translateBtn = document.getElementById('translate-btn');
        const ancientText = document.getElementById('ancient-text');

        if (translateBtn) {
            translateBtn.addEventListener('click', () => {
                this.translateText();
            });
        }

        if (ancientText) {
            // الترجمة التلقائية عند الضغط على Enter
            ancientText.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    e.preventDefault();
                    this.translateText();
                }
            });
        }

        // تحديث زر الترجمة عند تغيير حالة API
        document.addEventListener('DOMContentLoaded', () => {
            this.updateTranslateButton();
        });
    }

    // تحديث حالة زر الترجمة
    updateTranslateButton() {
        const translateBtn = document.getElementById('translate-btn');
        if (translateBtn) {
            if (openAIManager.isReady()) {
                translateBtn.disabled = false;
                translateBtn.title = 'الترجمة باستخدام الذكاء الاصطناعي';
            } else {
                translateBtn.disabled = true;
                translateBtn.title = 'يجب إدخال مفتاح OpenAI API صالح أولاً';
            }
        }
    }

    // تهيئة أزرار اختيار الخط
    initScriptButtons() {
        document.querySelectorAll('.script-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.script-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentScript = e.target.dataset.script;
                this.updatePlaceholder();
            });
        });
    }

    // تحديث النص النائب بناءً على نوع الخط
    updatePlaceholder() {
        const textarea = document.getElementById('ancient-text');
        if (!textarea) return;

        const placeholders = {
            musnad: '𐩬𐩡𐩥𐩬 𐩥𐩬𐩡𐩥 𐩥𐩬𐩡𐩥... (النص المسندي)',
            himyaric: '𐩺𐩣𐩬 𐩢𐩣𐩡𐩫 𐩧𐩺𐩵𐩬... (النص الحميري)',
            qatabanic: '𐩤𐩩𐩨𐩬 𐩺𐩣𐩬𐩩 𐩡𐩥𐩬... (النص القتباني)'
        };

        textarea.placeholder = placeholders[this.currentScript] || 'أدخل النص القديم...';
    }

    // ترجمة النص
    async translateText() {
        if (this.isTranslating) return;

        // التحقق من وجود مفتاح API صالح
        if (!openAIManager.isReady()) {
            this.showError('يجب إدخال مفتاح OpenAI API صالح أولاً. استخدم قسم إدارة المفتاح في الأعلى.');
            return;
        }

        const text = document.getElementById('ancient-text').value.trim();
        if (!text) {
            this.showError('يرجى إدخال نص للترجمة');
            return;
        }

        this.isTranslating = true;
        this.showLoading();

        try {
            const result = await this.processWithOpenAI(text);
            this.displayResults(result);
        } catch (error) {
            console.error('Translation error:', error);
            this.showError(`خطأ في الترجمة: ${error.message}`);
        } finally {
            this.isTranslating = false;
            this.hideLoading();
        }
    }

    // معالجة الترجمة باستخدام OpenAI
    async processWithOpenAI(text) {
        const scriptNames = {
            musnad: 'المسند السبئي',
            himyaric: 'الحميري',
            qatabanic: 'القتباني'
        };

        const prompt = `
        أنت خبير متخصص في الآثار اليمنية القديمة واللغات العربية الجنوبية. 
        لديك خبرة عميقة في تحليل النقوش والخطوط اليمنية القديمة.

        المهمة: تحليل النقش التالي المكتوب بالخط ${scriptNames[this.currentScript]}:

        النص: "${text}"

        يرجى تحليل هذا النقش وتقديم المعلومات التالية بتنسيق JSON دقيق:

        {
            "translation": "الترجمة العربية الدقيقة للنص",
            "kingdom": "اسم المملكة (سبأ، حمير، قتبان، معين، حضرموت، أوسان)",
            "period": "الفترة الزمنية التقريبية",
            "location": "الموقع المحتمل للنقش",
            "historical_context": "السياق التاريخي المفصل للنقش",
            "linguistic_analysis": "التحليل اللغوي والملاحظات على النص",
            "significance": "الأهمية التاريخية والأثرية",
            "confidence": "درجة الثقة في التحليل (من 1 إلى 10)"
        }

        ملاحظات مهمة:
        - كن دقيقاً في الترجمة والسياق التاريخي
        - اذكر أي غموض أو عدم تأكد في التحليل
        - قدم تفسيرات بديلة إذا كان النص يحتمل أكثر من معنى
        - راعي الخصائص اللغوية للخط ${scriptNames[this.currentScript]}
        `;

        const response = await openAIManager.makeOpenAICall(
            "gpt-4",
            [{ role: "user", content: prompt }],
            2000
        );

        const content = response.choices[0].message.content;
        
        // محاولة استخراج JSON من الرد
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('لم يتم العثور على تنسيق JSON في الرد');
            }
        } catch (parseError) {
            // إذا فشل تحليل JSON، استخدم الرد كما هو
            return {
                translation: content,
                kingdom: "غير محدد",
                period: "غير محدد",
                location: "غير محدد",
                historical_context: "تعذر التحليل التفصيلي",
                linguistic_analysis: "يرجى مراجعة النص المدخل",
                significance: "غير محدد",
                confidence: 5
            };
        }
    }

    // عرض النتائج
    displayResults(result) {
        const translationResult = document.getElementById('translation-result');
        const kingdomResult = document.getElementById('kingdom-result');
        const periodResult = document.getElementById('period-result');
        const locationResult = document.getElementById('location-result');
        const contextResult = document.getElementById('context-result');

        if (translationResult) {
            translationResult.innerHTML = `
                <div class="translation-output">
                    <p class="translated-text">${result.translation}</p>
                    <div class="translation-meta">
                        <span class="script-badge">${this.getScriptName()}</span>
                        <span class="confidence-badge">ثقة: ${result.confidence}/10</span>
                    </div>
                </div>
            `;
        }

        if (kingdomResult) kingdomResult.textContent = result.kingdom;
        if (periodResult) periodResult.textContent = result.period;
        if (locationResult) locationResult.textContent = result.location;
        
        if (contextResult) {
            contextResult.innerHTML = `
                <div class="detailed-context">
                    <p><strong>السياق التاريخي:</strong> ${result.historical_context}</p>
                    <p><strong>التحليل اللغوي:</strong> ${result.linguistic_analysis}</p>
                    <p><strong>الأهمية:</strong> ${result.significance}</p>
                </div>
            `;
        }

        // إضافة أنماط إضافية إذا لزم الأمر
        this.addResultStyles();
    }

    // الحصول على اسم الخط
    getScriptName() {
        const scriptNames = {
            musnad: 'الخط المسند',
            himyaric: 'الخط الحميري', 
            qatabanic: 'الخط القتباني'
        };
        return scriptNames[this.currentScript] || 'النص القديم';
    }

    // إضافة أنماط النتائج
    addResultStyles() {
        const styleId = 'translation-result-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .translation-meta {
                display: flex;
                gap: 1rem;
                margin-top: 1rem;
                flex-wrap: wrap;
            }
            
            .script-badge, .confidence-badge {
                background: var(--primary-gold);
                color: white;
                padding: 0.3rem 0.8rem;
                border-radius: 15px;
                font-size: 0.9rem;
                font-weight: 600;
            }
            
            .confidence-badge {
                background: var(--secondary-bronze);
            }
            
            .detailed-context {
                line-height: 1.8;
            }
            
            .detailed-context p {
                margin-bottom: 1rem;
                padding: 1rem;
                background: var(--parchment);
                border-radius: 8px;
                border-right: 3px solid var(--primary-gold);
            }
            
            .detailed-context strong {
                color: var(--ancient-brown);
                display: block;
                margin-bottom: 0.5rem;
            }
        `;
        document.head.appendChild(style);
    }

    // عرض حالة التحميل
    showLoading() {
        const translateBtn = document.getElementById('translate-btn');
        const translationResult = document.getElementById('translation-result');
        const analysisResult = document.getElementById('analysis-result');

        if (translateBtn) {
            translateBtn.disabled = true;
            translateBtn.innerHTML = '<div class="loading"></div> جاري الترجمة...';
        }

        if (translationResult) {
            translationResult.innerHTML = '<div class="loading">جاري تحليل النص باستخدام الذكاء الاصطناعي...</div>';
        }

        if (analysisResult) {
            analysisResult.querySelectorAll('.result-value').forEach(el => {
                el.textContent = 'جاري التحليل...';
            });
        }
    }

    // إخفاء حالة التحميل
    hideLoading() {
        const translateBtn = document.getElementById('translate-btn');
        if (translateBtn) {
            translateBtn.disabled = false;
            translateBtn.innerHTML = '<span class="btn-icon">🔍</span> ترجمة النص';
        }
    }

    // عرض خطأ
    showError(message) {
        const translationResult = document.getElementById('translation-result');
        if (translationResult) {
            translationResult.innerHTML = `<div class="error">${message}</div>`;
        }
    }
}

// تهيئة المترجم عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.textTranslator = new TextTranslator();
});