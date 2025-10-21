// مدير مفتاح OpenAI API
class OpenAIManager {
    constructor() {
        this.apiKey = null;
        this.isValid = false;
        this.lastTested = null;
        this.init();
    }

    init() {
        this.loadApiKey();
        this.initEventListeners();
        this.updateStatusDisplay();
    }

    // تحميل المفتاح من localStorage
    loadApiKey() {
        try {
            const savedKey = localStorage.getItem('openai_api_key');
            if (savedKey) {
                this.apiKey = savedKey;
                // تحديث الحقل
                const keyInput = document.getElementById('openai-api-key');
                if (keyInput) keyInput.value = savedKey;
                this.testApiKey(); // اختبار المفتاح تلقائياً عند التحميل
            }
        } catch (error) {
            console.error('Error loading API key:', error);
        }
    }

    // حفظ المفتاح في localStorage
    saveApiKey(key) {
        try {
            const trimmedKey = key.trim();
            if (!trimmedKey) {
                throw new Error('المفتاح لا يمكن أن يكون فارغاً');
            }

            if (!trimmedKey.startsWith('sk-')) {
                throw new Error('مفتاح OpenAI يجب أن يبدأ بـ sk-');
            }

            localStorage.setItem('openai_api_key', trimmedKey);
            this.apiKey = trimmedKey;
            this.showSuccess('تم حفظ المفتاح بنجاح!');
            
            // اختبار المفتاح تلقائياً بعد الحفظ
            this.testApiKey();
            
            return true;
        } catch (error) {
            this.showError(error.message);
            return false;
        }
    }

    // مسح المفتاح
    clearApiKey() {
        try {
            localStorage.removeItem('openai_api_key');
            this.apiKey = null;
            this.isValid = false;
            this.lastTested = null;
            
            const keyInput = document.getElementById('openai-api-key');
            if (keyInput) keyInput.value = '';
            
            this.showSuccess('تم مسح المفتاح بنجاح');
            this.updateStatusDisplay();
            return true;
        } catch (error) {
            this.showError('خطأ في مسح المفتاح');
            return false;
        }
    }

    // اختبار المفتاح
    async testApiKey() {
        if (!this.apiKey) {
            this.showError('لم يتم إدخال مفتاح API');
            return false;
        }

        this.showTestingStatus();

        try {
            const response = await this.makeOpenAICall(
                "gpt-3.5-turbo",
                [{ role: "user", content: "Say 'Hello' only." }],
                5
            );

            this.isValid = true;
            this.lastTested = new Date();
            this.showSuccess('المفتاح صالح ويمكن استخدامه!');
            this.updateStatusDisplay();
            return true;

        } catch (error) {
            this.isValid = false;
            this.handleTestError(error);
            return false;
        }
    }

    // إجراء استدعاء لـ OpenAI
    async makeOpenAICall(model, messages, maxTokens = 1000) {
        if (!this.apiKey) {
            throw new Error('لم يتم تعريف مفتاح OpenAI API');
        }

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: messages,
                max_tokens: maxTokens,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(this.getErrorMessage(response.status, errorData));
        }

        return await response.json();
    }

    // الحصول على رسالة الخطأ
    getErrorMessage(status, errorData) {
        const errors = {
            401: 'مفتاح API غير صالح أو منتهي الصلاحية',
            429: 'تم تجاوز حد الاستخدام، يرجى المحاولة لاحقاً',
            500: 'خطأ في الخادم الداخلي لـ OpenAI',
            503: 'الخدمة غير متوفرة حالياً'
        };

        return errors[status] || errorData.error?.message || `خطأ غير معروف: ${status}`;
    }

    // تهيئة مستمعي الأحداث
    initEventListeners() {
        // حفظ المفتاح
        document.getElementById('save-api-key')?.addEventListener('click', () => {
            const keyInput = document.getElementById('openai-api-key');
            if (keyInput) {
                this.saveApiKey(keyInput.value);
            }
        });

        // اختبار المفتاح
        document.getElementById('test-api-key')?.addEventListener('click', () => {
            this.testApiKey();
        });

        // مسح المفتاح
        document.getElementById('clear-api-key')?.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من رغبتك في مسح المفتاح؟')) {
                this.clearApiKey();
            }
        });

        // إظهار/إخفاء المفتاح
        document.getElementById('toggle-key-visibility')?.addEventListener('click', () => {
            this.toggleKeyVisibility();
        });

        // إظهار/إخفاء قسم API
        document.getElementById('api-key-header')?.addEventListener('click', (e) => {
            if (!e.target.closest('.api-key-toggle')) {
                this.toggleApiKeySection();
            }
        });

        document.getElementById('api-key-toggle')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleApiKeySection();
        });

        // حفظ بالزر Enter
        document.getElementById('openai-api-key')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveApiKey(e.target.value);
            }
        });
    }

    // تبديل رؤية المفتاح
    toggleKeyVisibility() {
        const keyInput = document.getElementById('openai-api-key');
        const eyeIcon = document.querySelector('.eye-icon');
        
        if (keyInput && eyeIcon) {
            if (keyInput.type === 'password') {
                keyInput.type = 'text';
                eyeIcon.textContent = '🔒';
            } else {
                keyInput.type = 'password';
                eyeIcon.textContent = '👁️';
            }
        }
    }

    // تبديل عرض قسم API
    toggleApiKeySection() {
        const apiSection = document.getElementById('api-key-manager');
        if (apiSection) {
            apiSection.classList.toggle('expanded');
        }
    }

    // عرض حالة الاختبار
    showTestingStatus() {
        const statusElement = document.getElementById('api-key-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="status-content key-status-testing">
                    <div class="status-icon">⏳</div>
                    <div class="status-details">
                        <h4>جاري اختبار المفتاح...</h4>
                        <p>يتم التحقق من صحة المفتاح مع خوادم OpenAI</p>
                    </div>
                    <div class="loading"></div>
                </div>
            `;
        }
    }

    // تحديث عرض الحالة
    updateStatusDisplay() {
        const statusElement = document.getElementById('api-key-status');
        const statusText = document.getElementById('api-status-text');
        
        if (!this.apiKey) {
            if (statusText) statusText.textContent = 'غير مُحمّل';
            if (statusElement) {
                statusElement.innerHTML = `
                    <div class="status-placeholder">
                        <p>لم يتم حفظ أي مفتاح بعد. يرجى إدخال مفتاح OpenAI API صالح.</p>
                    </div>
                `;
            }
            return;
        }

        const statusClass = this.isValid ? 'key-status-active' : 'key-status-error';
        const statusIcon = this.isValid ? '✅' : '❌';
        const statusTitle = this.isValid ? 'المفتاح صالح' : 'المفتاح غير صالح';
        const statusMessage = this.isValid 
            ? `تم الاختبار بنجاح في ${this.lastTested?.toLocaleString('ar-EG') || 'غير معروف'}`
            : 'المفتاح غير صالح أو انتهت صلاحيته';

        // تحديث نص الحالة في الشريط
        if (statusText) {
            statusText.textContent = this.isValid ? 'صالح' : 'غير صالح';
            statusText.style.background = this.isValid ? 
                'rgba(39, 174, 96, 0.3)' : 'rgba(231, 76, 60, 0.3)';
            statusText.style.color = this.isValid ? '#27ae60' : '#e74c3c';
        }

        // تحديث محتوى الحالة التفصيلي
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="status-content ${statusClass}">
                    <div class="status-icon">${statusIcon}</div>
                    <div class="status-details">
                        <h4>${statusTitle}</h4>
                        <p>${statusMessage}</p>
                        <small>المفتاح: ${this.getMaskedApiKey()}</small>
                    </div>
                    <div class="status-actions">
                        <button class="ancient-button small" onclick="openAIManager.testApiKey()">
                            إعادة الاختبار
                        </button>
                    </div>
                </div>
            `;
        }
    }

    // الحصول على المفتاح مقنع
    getMaskedApiKey() {
        if (!this.apiKey) return '';
        return this.apiKey.substring(0, 7) + '...' + this.apiKey.substring(this.apiKey.length - 4);
    }

    // معالجة أخطاء الاختبار
    handleTestError(error) {
        console.error('API Key test failed:', error);
        this.showError(`فشل اختبار المفتاح: ${error.message}`);
        this.updateStatusDisplay();
    }

    // عرض رسائل النجاح
    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    // عرض رسائل الخطأ
    showError(message) {
        this.showMessage(message, 'error');
    }

    // عرض الرسائل
    showMessage(message, type) {
        // إزالة أي رسائل سابقة
        const existingMessage = document.querySelector('.api-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // إنشاء رسالة جديدة
        const messageDiv = document.createElement('div');
        messageDiv.className = `api-message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 120px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success)' : 'var(--error)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 400px;
        `;

        document.body.appendChild(messageDiv);

        // إزالة الرسالة بعد 4 ثوان
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 300);
            }
        }, 4000);
    }

    // التحقق من جاهزية API
    isReady() {
        return this.apiKey && this.isValid;
    }

    // الحصول على المفتاح
    getApiKey() {
        return this.apiKey;
    }

    // التحقق من الصلاحية
    isValidKey() {
        return this.isValid;
    }
}

// إنشاء نسخة عامة للمدير
const openAIManager = new OpenAIManager();

// جعل المدير متاحاً globally
window.openAIManager = openAIManager;

// إضافة أنماط الرسائل
const messageStyles = document.createElement('style');
messageStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(messageStyles);