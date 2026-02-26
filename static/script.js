// 聊天历史
let chatHistory = [];
let isGenerating = false;

// DOM 元素
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');
const clearBtn = document.getElementById('clearBtn');

// 配置 marked
marked.setOptions({
    breaks: true,
    gfm: true
});

// 发送消息
async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message || isGenerating) return;

    isGenerating = true;
    sendBtn.disabled = true;

    // 添加用户消息
    addMessage('user', message);
    chatHistory.push({ role: 'user', content: message });
    chatInput.value = '';

    // 添加助手消息占位
    const assistantMessageId = addMessage('assistant', '');

    // 流式获取响应
    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: message,
                history: chatHistory.slice(0, -1)
            })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantResponse = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const text = decoder.decode(value);
            const lines = text.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));
                        if (data.content) {
                            assistantResponse += data.content;
                            updateMessage(assistantMessageId, assistantResponse);
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            }
        }

        chatHistory.push({ role: 'assistant', content: assistantResponse });
    } catch (error) {
        console.error('Error:', error);
        updateMessage(assistantMessageId, '抱歉，发生了错误。请确保 Ollama 服务正在运行。');
    } finally {
        isGenerating = false;
        sendBtn.disabled = false;
        chatInput.focus();
    }
}

// 添加消息
function addMessage(role, content) {
    const messageId = 'msg-' + Date.now();

    // 移除欢迎消息
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) welcomeMsg.remove();

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    messageDiv.id = messageId;

    const avatarSvg = role === 'user'
        ? '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';

    messageDiv.innerHTML = `
        <div class="message-avatar">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                ${avatarSvg}
            </svg>
        </div>
        <div class="message-content">${renderContent(content)}</div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageId;
}

// 更新消息
function updateMessage(messageId, content) {
    const messageDiv = document.getElementById(messageId);
    if (messageDiv) {
        const contentDiv = messageDiv.querySelector('.message-content');
        contentDiv.innerHTML = renderContent(content);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// 渲染内容（处理 think、markdown、latex）
function renderContent(text) {
    if (!text) return '';

    // 处理各种格式的思考标签
    let thinkContent = '';
    let mainContent = text;

    // 匹配 think 标签
    const thinkMatch = text.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
        thinkContent = thinkMatch[1].trim();
        mainContent = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    }

    // 转义 HTML 但保留 markdown 和 latex
    let escaped = escapeHtml(mainContent);

    // 渲染 Markdown
    let rendered = marked.parse(escaped);

    // 渲染 LaTeX 数学公式
    rendered = renderLatex(rendered);

    // 如果有思考内容，添加到前面（可折叠）
    if (thinkContent) {
        const escapedThink = escapeHtml(thinkContent);
        const renderedThink = marked.parse(escapedThink);
        const latexThink = renderLatex(renderedThink);
        rendered = `<div class="think-block">
            <div class="think-header" onclick="toggleThink(this)">
                <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 9l6 6 6-6"/>
                </svg>
                <span class="think-icon">🤔</span>
                <span>思考过程</span>
            </div>
            <div class="think-content">${latexThink}</div>
        </div>` + rendered;
    }

    return rendered;
}

// 渲染 LaTeX
function renderLatex(html) {
    // 渲染行内公式 $...$
    html = html.replace(/\$([^\$\n]+?)\$/g, (match, formula) => {
        try {
            return katex.renderToString(formula, { throwOnError: false, displayMode: false });
        } catch (e) {
            return match;
        }
    });

    // 渲染显示公式 $$...$$
    html = html.replace(/\$\$([^\$\n]+?)\$\$/g, (match, formula) => {
        try {
            return katex.renderToString(formula, { throwOnError: false, displayMode: true });
        } catch (e) {
            return match;
        }
    });

    // 渲染 \[...\] 格式的显示公式
    html = html.replace(/\\\[([\s\S]*?)\\\]/g, (match, formula) => {
        try {
            return katex.renderToString(formula.trim(), { throwOnError: false, displayMode: true });
        } catch (e) {
            return match;
        }
    });

    // 渲染 \(...\) 格式的行内公式
    html = html.replace(/\\\(([^)]+?)\\\)/g, (match, formula) => {
        try {
            return katex.renderToString(formula.trim(), { throwOnError: false, displayMode: false });
        } catch (e) {
            return match;
        }
    });

    // 渲染 \dfrac{}{} 格式
    html = html.replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, (match, num, den) => {
        try {
            return katex.renderToString('\\frac{' + num + '}{' + den + '}', { throwOnError: false, displayMode: false });
        } catch (e) {
            return match;
        }
    });

    // 渲染 \frac{}{} 格式
    html = html.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (match, num, den) => {
        try {
            return katex.renderToString('\\frac{' + num + '}{' + den + '}', { throwOnError: false, displayMode: false });
        } catch (e) {
            return match;
        }
    });

    // 渲染 \boxed{...} 格式
    html = html.replace(/\\boxed\{([^{}]+(?:\{[^{}]*\}[^{}]*)*)\}/g, (match, formula) => {
        try {
            return '<span class="katex-boxed" style="display:inline-block;padding:4px 8px;background:rgba(255,107,157,0.2);border-radius:4px;">' + katex.renderToString(formula, { throwOnError: false, displayMode: false }) + '</span>';
        } catch (e) {
            return match;
        }
    });

    return html;
}

// 切换思考内容折叠状态
function toggleThink(header) {
    header.classList.toggle('collapsed');
    const content = header.nextElementSibling;
    content.classList.toggle('collapsed');
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 新建对话
function newChat() {
    chatHistory = [];
    chatMessages.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </div>
            <h2>你好，我是白菜 AI</h2>
            <p>基于 DeepSeek-R1-Distill-Qwen 本地部署<br>请在下方输入你的问题开始对话。</p>
        </div>
    `;
}

// 清空对话
function clearChat() {
    if (chatHistory.length > 0) {
        if (confirm('确定要清空所有对话吗？')) {
            newChat();
        }
    }
}

// 事件监听
sendBtn.addEventListener('click', sendMessage);
newChatBtn.addEventListener('click', newChat);
clearBtn.addEventListener('click', clearChat);

chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// 自动调整输入框高度
chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 150) + 'px';
});

// 页面加载完成后聚焦输入框
window.addEventListener('load', () => {
    chatInput.focus();
});
