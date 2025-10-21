// محلل الصور للنقوش الأثرية
class ImageAnalyzer {
    constructor() {
        this.currentImage = null;
        this.isAnalyzing = false;
        this.worker = null;
        this.init();
    }

    init() {
        this.initEventListeners();
        this.initTesseract();
        this.updateAnalyzeButton();
    }

    // تهيئة مستمعي الأحداث
    initEventListeners() {
        const uploadArea = document.getElementById('upload-area');
        const imageInput = document.getElementById('image-input');
        const analyzeBtn = document.getElementById('analyze-image-btn');

        // النقر على منطقة الرفع
        if (uploadArea) {
            uploadArea.addEventListener('click', () => {
                imageInput.click();
            });
        }

        // سحب وإفلات الملفات
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                const file = e.dataTransfer.files[0];
                if (file) this.handleImageFile(file);
            });
        }

        // اختيار الملف من المدخل
        if (imageInput) {
            imageInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    this.handleImageFile(e.target.files[0]);
                }
            });
        }

        // تحليل الصورة
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => {
                this.analyzeImage();
            });
        }

        // تحديث زر التحليل عند تغيير حالة API
        document.addEventListener('DOMContentLoaded', () => {
            this.updateAnalyzeButton();
        });
    }

    // تحديث حالة زر التحليل
    updateAnalyzeButton() {
        const analyzeBtn = document.getElementById('analyze-image-btn');
        if (analyzeBtn) {
            if (openAIManager.isReady()) {
                analyzeBtn.disabled = false;
                analyzeBtn.title = 'تحليل الصورة باستخدام الذكاء الاصطناعي';
            } else {
                analyzeBtn.disabled = true;
                analyzeBtn.title = 'يجب إدخال مفتاح OpenAI API صالح أولاً';
            }
        }
    }

    // تهيئة Tesseract.js
    async initTesseract() {
        try {
            // Tesseract سيتم تحميله تلقائياً من CDN
            console.log('Tesseract.js is ready');
        } catch (error) {
            console.error('Failed to initialize Tesseract:', error);
        }
    }

    // معالجة ملف الصورة
    handleImageFile(file) {
        if (!file.type.startsWith('image/')) {
            this.showError('يرجى اختيار ملف صورة فقط');
            return;
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB حد أقصى
            this.showError('حجم الصورة يجب أن يكون أقل من 5MB');
            return;
        }

        this.currentImage = file;
        this.displayImagePreview(file);
    }

    // عرض معاينة الصورة
    displayImagePreview(file) {
        const reader = new FileReader();
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');

        reader.onload = (e) => {
            previewImg.src = e.target.result;
            preview.style.display = 'block';
            
            // تمرير سلس إلى قسم المعاينة
            preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };

        reader.readAsDataURL(file);
    }

    // تحليل الصورة
    async analyzeImage() {
        if (this.isAnalyzing) return;

        if (!this.currentImage) {
            this.showError('يرجى اختيار صورة أولاً');
            return;
        }

        if (!openAIManager.isReady()) {
            this.showError('يجب إدخال مفتاح OpenAI API صالح أولاً. استخدم قسم إدارة المفتاح في الأعلى.');
            return;
        }

        this.isAnalyzing = true;
        this.showAnalysisLoading();

        try {
            // استخراج النص من الصورة
            const extractedText = await this.extractTextFromImage(this.currentImage);
            
            // تحليل النص المستخرج
            const analysis = await this.analyzeExtractedText(extractedText);
            
            // عرض النتائج
            this.displayAnalysisResults(extractedText, analysis);
        } catch (error) {
            console.error('Image analysis error:', error);
            this.showError(`حدث خطأ في تحليل الصورة: ${error.message}`);
        } finally {
            this.isAnalyzing = false;
            this.hideAnalysisLoading();
        }
    }

    // استخراج النص من الصورة
    async extractTextFromImage(imageFile) {
        try {
            // استخدام Tesseract.js لاستخراج النص
            const { createWorker } = Tesseract;
            const worker = await createWorker('eng+ara');
            
            const { data: { text } } = await worker.recognize(imageFile);
            await worker.terminate();
            
            return this.cleanExtractedText(text);
        } catch (error) {
            console.error('Text extraction failed:', error);
            throw new Error('فشل في استخراج النص من الصورة');
        }
    }

    // تنظيف النص المستخرج
    cleanExtractedText(text) {
        return text
            .replace(/\n+/g, '\n')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // تحليل النص المستخرج باستخدام OpenAI
    async analyzeExtractedText(text) {
        if (!openAIManager.isReady()) {
            throw new Error('يجب إدخال مفتاح OpenAI API صالح أولاً');
        }

        if (!text || text.length < 5) {
            return {
                correctedText: 'لم يتم العثور على نص واضح في الصورة',
                translation: 'يرجى تحميل صورة أوضح تحتوي على نقوش أثرية',
                kingdom: 'غير محدد',
                period: 'غير محدد',
                historical_analysis: 'تعذر تحليل النص المستخرج',
                archaeological_significance: 'غير محدد',
                notes: 'تحليل أولي - يوصى بمراجعة الخبير',
                confidence: 1
            };
        }

        const prompt = `
        أنت خبير في الآثار اليمنية القديمة وتحليل النقوش الأثرية.
        
        النص التالي تم استخراجه من صورة نقش أثري يمني. قد يكون النص غير كامل أو به أخطاء بسبب عملية الاستخراج.

        النص المستخرج: "${text}"

        يرجى:
        1. تصحيح النص وإكماله إذا أمكن
        2. ترجمته إلى العربية
        3. تحليله أثرياً وتاريخياً

        أجب بالتنسيق JSON التالي:

        {
            "correctedText": "النص المصحح والمكتمل",
            "translation": "الترجمة العربية الدقيقة",
            "kingdom": "المملكة (سبأ، حمير، قتبان، معين، حضرموت، أوسان)",
            "period": "الفترة الزمنية",
            "historical_analysis": "التحليل التاريخي المفصل",
            "archaeological_significance": "الأهمية الأثرية",
            "notes": "ملاحظات إضافية عن جودة الاستخراج والثقة",
            "confidence": "درجة الثقة في التحليل (1-10)"
        }

        كن حذراً في التحليل واذكر أي غموض أو عدم تأكد.
        `;

        const response = await openAIManager.makeOpenAICall(
            "gpt-4",
            [{ role: "user", content: prompt }],
            1500
        );

        const content = response.choices[0].message.content;
        
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('لم يتم العثور على تنسيق JSON في الرد');
            }
        } catch (parseError) {
            return {
                correctedText: text,
                translation: content,
                kingdom: "غير محدد",
                period: "غير محدد",
                historical_analysis: "تعذر التحليل التفصيلي",
                archaeological_significance: "غير محدد",
                notes: "تحليل أولي - يوصى بمراجعة الخبير",
                confidence: 5
            };
        }
    }

    // عرض نتائج التحليل
    displayAnalysisResults(extractedText, analysis) {
        const extractedResult = document.getElementById('extracted-text-result');
        const analysisResult = document.getElementById('image-analysis-result');

        if (extractedResult) {
            extractedResult.innerHTML = `
                <div class="extracted-text-output">
                    <p class="extracted-text">${extractedText}</p>
                    <div class="extraction-meta">
                        <span class="char-count">${extractedText.length} حرف</span>
                    </div>
                </div>
            `;
        }

        if (analysisResult) {
            analysisResult.innerHTML = `
                <div class="detailed-analysis">
                    <div class="analysis-section">
                        <h4>النص المصحح:</h4>
                        <p class="corrected-text">${analysis.correctedText}</p>
                    </div>
                    
                    <div class="analysis-section">
                        <h4>الترجمة العربية:</h4>
                        <p class="translation-text">${analysis.translation}</p>
                    </div>
                    
                    <div class="analysis-grid">
                        <div class="analysis-item">
                            <strong>المملكة:</strong>
                            <span class="result-value">${analysis.kingdom}</span>
                        </div>
                        <div class="analysis-item">
                            <strong>الفترة:</strong>
                            <span class="result-value">${analysis.period}</span>
                        </div>
                        <div class="analysis-item">
                            <strong>الثقة:</strong>
                            <span class="result-value">${analysis.confidence}/10</span>
                        </div>
                    </div>
                    
                    <div class="analysis-section">
                        <h4>التحليل التاريخي:</h4>
                        <p class="context-text">${analysis.historical_analysis}</p>
                    </div>
                    
                    <div class="analysis-section">
                        <h4>الأهمية الأثرية:</h4>
                        <p class="significance-text">${analysis.archaeological_significance}</p>
                    </div>
                    
                    ${analysis.notes ? `
                    <div class="analysis-section">
                        <h4>ملاحظات:</h4>
                        <p class="notes-text">${analysis.notes}</p>
                    </div>
                    ` : ''}
                </div>
            `;
        }
    }

    // عرض حالة التحميل للتحليل
    showAnalysisLoading() {
        const analyzeBtn = document.getElementById('analyze-image-btn');
        const extractedResult = document.getElementById('extracted-text-result');
        const analysisResult = document.getElementById('image-analysis-result');

        if (analyzeBtn) {
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<div class="loading"></div> جاري التحليل...';
        }

        if (extractedResult) {
            extractedResult.innerHTML = '<div class="loading">جاري استخراج النص من الصورة...</div>';
        }

        if (analysisResult) {
            analysisResult.innerHTML = '<div class="loading">جاري تحليل النص وتحديد الفترة...</div>';
        }
    }

    // إخفاء حالة التحميل
    hideAnalysisLoading() {
        const analyzeBtn = document.getElementById('analyze-image-btn');
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<span class="btn-icon">🔬</span> تحليل النقش';
        }
    }

    // عرض خطأ
    showError(message) {
        const analysisResult = document.getElementById('image-analysis-result');
        if (analysisResult) {
            analysisResult.innerHTML = `<div class="error">${message}</div>`;
        }
    }

    // تنظيف الموارد
    destroy() {
        if (this.worker) {
            this.worker.terminate();
        }
    }
}

// تهيئة محلل الصور عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.imageAnalyzer = new ImageAnalyzer();
});

// تنظيف الموارد عند إغلاق الصفحة
window.addEventListener('beforeunload', () => {
    if (window.imageAnalyzer) {
        window.imageAnalyzer.destroy();
    }
});