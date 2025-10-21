// لوحة مفاتيح الخط المسند
class MusnadKeyboard {
    constructor() {
        this.currentText = '';
        this.init();
    }

    init() {
        this.initEventListeners();
        this.updatePreview();
    }

    // تهيئة مستمعي الأحداث
    initEventListeners() {
        // أزرار الأحرف
        document.querySelectorAll('.keyboard-key[data-char]').forEach(key => {
            key.addEventListener('click', (e) => {
                const char = e.target.dataset.char;
                this.addCharacter(char);
                this.animateKeyPress(e.target);
            });
        });

        // أزرار التحكم
        document.querySelectorAll('.keyboard-key[data-action]').forEach(key => {
            key.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleControlAction(action);
                this.animateKeyPress(e.target);
            });
        });

        // أزرار الإجراءات
        document.getElementById('use-in-translator')?.addEventListener('click', () => {
            this.useInTranslator();
        });

        document.getElementById('reset-keyboard')?.addEventListener('click', () => {
            this.resetKeyboard();
        });

        document.getElementById('copy-text')?.addEventListener('click', () => {
            this.copyToClipboard();
        });

        // اختصارات لوحة المفاتيح
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // السماح باللصق في معاينة النص
        document.getElementById('text-preview')?.addEventListener('paste', (e) => {
            this.handlePaste(e);
        });

        // السماح بكتابة النص مباشرة في المعاينة
        document.getElementById('text-preview')?.addEventListener('click', () => {
            this.activateTextInput();
        });
    }

    // إضافة حرف إلى النص
    addCharacter(char) {
        this.currentText += char;
        this.updatePreview();
    }

    // معالجة إجراءات التحكم
    handleControlAction(action) {
        switch (action) {
            case 'space':
                this.addCharacter(' ');
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'clear':
                this.clearText();
                break;
            case 'copy':
                this.copyToClipboard();
                break;
            case 'paste':
                this.pasteFromClipboard();
                break;
        }
    }

    // حذف آخر حرف
    backspace() {
        if (this.currentText.length > 0) {
            this.currentText = this.currentText.slice(0, -1);
            this.updatePreview();
        }
    }

    // مسح النص بالكامل
    clearText() {
        this.currentText = '';
        this.updatePreview();
    }

    // تحديث معاينة النص
    updatePreview() {
        const previewElement = document.getElementById('preview-text');
        if (previewElement) {
            if (this.currentText) {
                previewElement.textContent = this.currentText;
                previewElement.classList.add('musnad-text');
            } else {
                previewElement.textContent = 'النص سيظهر هنا...';
                previewElement.classList.remove('musnad-text');
            }
        }
    }

    // نسخ النص إلى الحافظة
    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.currentText);
            this.showCopySuccess();
        } catch (err) {
            // طريقة بديلة للنسخ
            this.fallbackCopyToClipboard();
        }
    }

    // طريقة بديلة للنسخ
    fallbackCopyToClipboard() {
        const textArea = document.createElement('textarea');
        textArea.value = this.currentText;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            this.showCopySuccess();
        } catch (err) {
            this.showError('فشل في نسخ النص');
        }
        document.body.removeChild(textArea);
    }

    // لصق النص من الحافظة
    async pasteFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            this.currentText += text;
            this.updatePreview();
        } catch (err) {
            this.showError('فشل في لصق النص');
        }
    }

    // معالجة اللصق
    handlePaste(event) {
        const pastedText = event.clipboardData.getData('text');
        this.currentText += pastedText;
        this.updatePreview();
        event.preventDefault();
    }

    // استخدام النص في المترجم
    useInTranslator() {
        if (!this.currentText) {
            this.showError('لا يوجد نص لاستخدامه');
            return;
        }

        const translatorTextarea = document.getElementById('ancient-text');
        if (translatorTextarea) {
            translatorTextarea.value = this.currentText;
            
            // التمرير إلى قسم المترجم
            document.getElementById('text-translator').scrollIntoView({
                behavior: 'smooth'
            });

            this.showSuccess('تم نقل النص إلى المترجم بنجاح');
        } else {
            this.showError('لم يتم العثور على حقل إدخال المترجم');
        }
    }

    // إعادة تعيين لوحة المفاتيح
    resetKeyboard() {
        this.currentText = '';
        this.updatePreview();
        this.showSuccess('تم مسح النص بنجاح');
    }

    // تفعيل إدخال النص المباشر
    activateTextInput() {
        const previewElement = document.getElementById('text-preview');
        const previewText = document.getElementById('preview-text');

        if (previewElement && previewText) {
            const currentText = this.currentText || '';
            
            // إنشاء حقل إدخال
            const input = document.createElement('textarea');
            input.value = currentText;
            input.className = 'text-input-active';
            input.style.width = '100%';
            input.style.minHeight = '60px';
            input.style.padding = '1rem';
            input.style.fontFamily = 'Cairo, sans-serif';
            input.style.fontSize = '1.5rem';
            input.style.border = '2px solid var(--primary-gold)';
            input.style.borderRadius = '8px';
            input.style.background = 'white';
            input.style.color = 'var(--ancient-brown)';
            input.style.textAlign = 'right';
            input.style.direction = 'rtl';

            // استبدال المعاينة بحقل الإدخال
            previewElement.innerHTML = '';
            previewElement.appendChild(input);
            input.focus();

            // حفظ النص عند الخروج من حقل الإدخال
            const saveText = () => {
                this.currentText = input.value;
                this.updatePreview();
            };

            input.addEventListener('blur', saveText);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    saveText();
                }
            });
        }
    }

    // معالجة اختصارات لوحة المفاتيح
    handleKeyboardShortcuts(event) {
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'c':
                    event.preventDefault();
                    this.copyToClipboard();
                    break;
                case 'v':
                    event.preventDefault();
                    this.pasteFromClipboard();
                    break;
                case 'Backspace':
                    event.preventDefault();
                    this.clearText();
                    break;
            }
        }

        // حذف بالزر Backspace العادي
        if (event.key === 'Backspace' && !event.ctrlKey) {
            const activeElement = document.activeElement;
            if (!activeElement || activeElement.tagName === 'BODY') {
                event.preventDefault();
                this.backspace();
            }
        }
    }

    // عرض رسالة نجاح النسخ
    showCopySuccess() {
        const copyBtn = document.getElementById('copy-text');
        if (copyBtn) {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<span class="btn-icon">✅</span> تم النسخ!';
            copyBtn.classList.add('copy-success');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('copy-success');
            }, 2000);
        }
        this.showSuccess('تم نسخ النص إلى الحافظة');
    }

    // عرض رسالة نجاح
    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    // عرض رسالة خطأ
    showError(message) {
        this.showMessage(message, 'error');
    }

    // عرض رسالة
    showMessage(message, type) {
        // إزالة أي رسائل سابقة
        const existingMessage = document.querySelector('.keyboard-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // إنشاء رسالة جديدة
        const messageDiv = document.createElement('div');
        messageDiv.className = `keyboard-message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success)' : 'var(--error)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(messageDiv);

        // إزالة الرسالة بعد 3 ثوان
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 300);
            }
        }, 3000);
    }

    // تأثير الضغط على الزر
    animateKeyPress(keyElement) {
        keyElement.classList.add('pressed');
        setTimeout(() => {
            keyElement.classList.remove('pressed');
        }, 100);
    }

    // الحصول على النص الحالي
    getCurrentText() {
        return this.currentText;
    }

    // تعيين نص جديد
    setText(text) {
        this.currentText = text;
        this.updatePreview();
    }
}

// تهيئة لوحة المفاتيح عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.musnadKeyboard = new MusnadKeyboard();
});

// إضافة أنماط الرسوم المتحركة للرسائل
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
    
    .text-input-active {
        resize: vertical;
        outline: none;
    }
    
    .text-input-active:focus {
        border-color: var(--primary-gold) !important;
        box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2) !important;
    }
    
    .keyboard-key.pressed {
        animation: keyPress 0.1s ease;
    }
    
    @keyframes keyPress {
        0% { transform: scale(1); }
        50% { transform: scale(0.95); }
        100% { transform: scale(1); }
    }
    
    .copy-success {
        background: var(--success) !important;
    }
`;
document.head.appendChild(messageStyles);