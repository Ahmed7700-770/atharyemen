// المساعد الذكي الآثاري
class AIAssistant {
    constructor() {
        this.conversationHistory = [];
        this.isThinking = false;
        this.init();
    }

    init() {
        this.initEventListeners();
        this.initQuickQuestions();
    }

    // تهيئة مستمعي الأحداث
    initEventListeners() {
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-message');

        if (sendButton) {
            sendButton.addEventListener('click', () => {
                this.sendMessage();
            });
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });

            chatInput.addEventListener('input', () => {
                this.toggleSendButton();
            });
        }
    }

    // تهيئة الأسئلة السريعة
    initQuickQuestions() {
        document.querySelectorAll('.question-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const question = e.target.dataset.question;
                if (question) {
                    this.addUserMessage(question);
                    this.processQuestion(question);
                }
            });
        });
    }

    // إرسال الرسالة
    sendMessage() {
        const chatInput = document.getElementById('chat-input');
        const message = chatInput.value.trim();

        if (!message || this.isThinking) return;

        this.addUserMessage(message);
        chatInput.value = '';
        this.toggleSendButton();

        this.processQuestion(message);
    }

    // تبديل حالة زر الإرسال
    toggleSendButton() {
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-message');

        if (chatInput && sendButton) {
            const hasText = chatInput.value.trim().length > 0;
            sendButton.disabled = !hasText || this.isThinking;
            sendButton.style.opacity = hasText && !this.isThinking ? '1' : '0.6';
        }
    }

    // إضافة رسالة المستخدم
    addUserMessage(message) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const messageElement = this.createMessageElement('user', message);
        chatMessages.appendChild(messageElement);
        this.scrollToBottom();

        // إضافة إلى سجل المحادثة
        this.conversationHistory.push({
            role: 'user',
            content: message,
            timestamp: new Date()
        });
    }

    // إضافة رسالة المساعد
    addBotMessage(message) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const messageElement = this.createMessageElement('bot', message);
        chatMessages.appendChild(messageElement);
        this.scrollToBottom();

        // إضافة إلى سجل المحادثة
        this.conversationHistory.push({
            role: 'assistant',
            content: message,
            timestamp: new Date()
        });
    }

    // إنشاء عنصر الرسالة
    createMessageElement(sender, message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatar = sender === 'user' ? '👤' : '👑';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <p>${this.formatMessage(message)}</p>
            </div>
        `;

        return messageDiv;
    }

    // تنسيق الرسالة
    formatMessage(message) {
        // تحويل الأسطر الجديدة إلى <br>
        return message.replace(/\n/g, '<br>');
    }

    // التمرير إلى الأسفل
    scrollToBottom() {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    // معالجة السؤال
    async processQuestion(question) {
        if (this.isThinking) return;

        this.isThinking = true;
        this.showThinkingIndicator();

        try {
            const response = await this.generateResponse(question);
            this.addBotMessage(response);
        } catch (error) {
            console.error('AI Assistant error:', error);
            this.addBotMessage('عذراً، حدث خطأ في المعالجة. يرجى المحاولة مرة أخرى.');
        } finally {
            this.isThinking = false;
            this.hideThinkingIndicator();
            this.toggleSendButton();
        }
    }

    // إنشاء الرد باستخدام OpenAI
    async generateResponse(question) {
        if (!openAIManager.isReady()) {
            throw new Error('يجب إدخال مفتاح OpenAI API صالح أولاً. استخدم قسم إدارة المفتاح في الأعلى.');
        }

        const prompt = `
        أنت مساعد ذكي متخصص في الآثار اليمنية القديمة والحضارات العربية الجنوبية.
        لديك معرفة عميقة بـ:
        - الممالك اليمنية القديمة (سبأ، حمير، قتبان، معين، حضرموت، أوسان)
        - الخطوط والكتابات القديمة (المسند، الحميري، القتباني)
        - النقوش الأثرية والتحليل اللغوي
        - التاريخ الاقتصادي والاجتماعي لتجارة البخور
        - العمارة والأنظمة الهندسية القديمة

        السؤال: "${question}"

        تعليمات الرد:
        - قدم إجابة دقيقة ومفصلة بناءً على المصادر الموثوقة
        - إذا كان السؤال يحتاج تحليل نصي، قدم تحليلاً شاملاً
        - اذكر أي غموض أو معلومات غير مؤكدة
        - استخدم اللغة العربية الفصحى مع بعض المرونة
        - أضف أمثلة من النقوش المعروفة إذا كان ذلك مناسباً
        - ركز على الدقة العلمية والمنهجية الأثرية

        يجب أن يكون الرد شاملاً ومفيداً للباحثين والمهتمين بالآثار.
        `;

        const response = await openAIManager.makeOpenAICall(
            "gpt-4",
            [{ role: "user", content: prompt }],
            1500
        );

        return response.choices[0].message.content;
    }

    // عرض مؤشر التفكير
    showThinkingIndicator() {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const thinkingElement = document.createElement('div');
        thinkingElement.className = 'message bot-message thinking';
        thinkingElement.id = 'thinking-indicator';
        
        thinkingElement.innerHTML = `
            <div class="message-avatar">👑</div>
            <div class="message-content">
                <div class="thinking-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;

        chatMessages.appendChild(thinkingElement);
        this.scrollToBottom();

        // إضافة النمط المطلوب
        this.addThinkingStyles();
    }

    // إخفاء مؤشر التفكير
    hideThinkingIndicator() {
        const thinkingElement = document.getElementById('thinking-indicator');
        if (thinkingElement) {
            thinkingElement.remove();
        }
    }

    // إضافة أنماط التفكير
    addThinkingStyles() {
        const styleId = 'thinking-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .thinking .message-content {
                min-height: 20px;
            }
            
            .thinking-dots {
                display: flex;
                gap: 4px;
            }
            
            .thinking-dots span {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: var(--stone-gray);
                animation: thinking 1.4s ease-in-out infinite both;
            }
            
            .thinking-dots span:nth-child(1) { animation-delay: -0.32s; }
            .thinking-dots span:nth-child(2) { animation-delay: -0.16s; }
            .thinking-dots span:nth-child(3) { animation-delay: 0s; }
            
            @keyframes thinking {
                0%, 80%, 100% { 
                    transform: scale(0.8);
                    opacity: 0.5;
                }
                40% { 
                    transform: scale(1);
                    opacity: 1;
                }
            }
        `;

        document.head.appendChild(style);
    }

    // تنظيف سجل المحادثة
    clearHistory() {
        this.conversationHistory = [];
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="message bot-message">
                    <div class="message-avatar">👑</div>
                    <div class="message-content">
                        <p>مرحباً! أنا المساعد الأثري المتخصص في حضارات اليمن القديمة. كيف يمكنني مساعدتك اليوم؟</p>
                    </div>
                </div>
            `;
        }
    }
}

// تهيئة المساعد عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.aiAssistant = new AIAssistant();
});