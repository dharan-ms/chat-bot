// Configuration
let config = {
    apiMode: 'rule',
    apiKey: '',
    theme: 'dark',
    backendUrl: 'http://localhost:3000/api/chat'
};

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const typingIndicator = document.getElementById('typingIndicator');
const settingsModal = document.getElementById('settingsModal');
const settingsBtn = document.getElementById('settingsBtn');
const closeSettings = document.getElementById('closeSettings');
const clearBtn = document.getElementById('clearBtn');
const apiModeSelect = document.getElementById('apiMode');
const apiKeyInput = document.getElementById('apiKey');
const apiKeyContainer = document.getElementById('apiKeyContainer');
const themeSelect = document.getElementById('theme');

// Load saved settings
function loadSettings() {
    const saved = localStorage.getItem('chatbotConfig');
    if (saved) {
        config = { ...config, ...JSON.parse(saved) };
        apiModeSelect.value = config.apiMode;
        apiKeyInput.value = config.apiKey;
        themeSelect.value = config.theme;
        applyTheme(config.theme);
        toggleApiKeyInput();
    }
}

// Save settings
function saveSettings() {
    localStorage.setItem('chatbotConfig', JSON.stringify(config));
}

// Apply theme
function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
}

// Toggle API key input visibility
function toggleApiKeyInput() {
    if (config.apiMode === 'gemini' || config.apiMode === 'openai') {
        apiKeyContainer.style.display = 'flex';
    } else {
        apiKeyContainer.style.display = 'none';
    }
}

// Event Listeners
settingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
});

closeSettings.addEventListener('click', () => {
    settingsModal.classList.remove('active');
});

settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.remove('active');
    }
});

apiModeSelect.addEventListener('change', (e) => {
    config.apiMode = e.target.value;
    toggleApiKeyInput();
    saveSettings();
});

apiKeyInput.addEventListener('input', (e) => {
    config.apiKey = e.target.value;
    saveSettings();
});

themeSelect.addEventListener('change', (e) => {
    config.theme = e.target.value;
    applyTheme(config.theme);
    saveSettings();
});

clearBtn.addEventListener('click', () => {
    if (confirm('Clear all messages?')) {
        chatMessages.innerHTML = '';
        addMessage('Hello! I\'m your AI assistant. How can I help you today?', 'bot');
    }
});

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = messageInput.value.trim();
    if (!message) return;

    addMessage(message, 'user');
    messageInput.value = '';

    showTyping();

    try {
        const response = await getResponse(message);
        hideTyping();
        addMessage(response, 'bot');
    } catch (error) {
        hideTyping();
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
        console.error('Error:', error);
    }
});

// Add message to chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'bot' ? '🤖' : '👤';

    const content = document.createElement('div');
    content.className = 'message-content';

    const p = document.createElement('p');
    p.textContent = text;

    const time = document.createElement('span');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    content.appendChild(p);
    content.appendChild(time);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show typing indicator
function showTyping() {
    typingIndicator.classList.add('active');
}

// Hide typing indicator
function hideTyping() {
    typingIndicator.classList.remove('active');
}

// Get response based on selected mode
async function getResponse(message) {
    switch (config.apiMode) {
        case 'rule':
            return getRuleBasedResponse(message);
        case 'backend':
            return getBackendResponse(message);
        case 'gemini':
            return getGeminiResponse(message);
        case 'openai':
            return getOpenAIResponse(message);
        default:
            return getRuleBasedResponse(message);
    }
}

// Helper function for math calculations
function handleMath(message) {
    const match = message.match(/(\d+)\s*([\+\-\*\/])\s*(\d+)/);
    if (match) {
        const [, num1, operator, num2] = match;
        const a = parseFloat(num1);
        const b = parseFloat(num2);
        let result;

        switch (operator) {
            case '+': result = a + b; break;
            case '-': result = a - b; break;
            case '*': result = a * b; break;
            case '/': result = b !== 0 ? a / b : 'Error: Division by zero'; break;
        }

        return `The result is: ${result}`;
    }
    return 'I can help with calculations! Try asking something like "calculate 5 + 3"';
}

// Helper function for knowledge queries
function handleTellMeAbout(message) {
    const topic = message.toLowerCase().replace(/tell me about/i, '').trim();

    const knowledge = {
        'ai': 'AI (Artificial Intelligence) refers to computer systems that can perform tasks that typically require human intelligence, such as learning, reasoning, and problem-solving.',
        'javascript': 'JavaScript is a versatile programming language primarily used for web development. It runs in browsers and on servers (Node.js).',
        'python': 'Python is a high-level, interpreted programming language known for its simplicity and readability. It\'s widely used in data science, AI, and web development.',
        'node': 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine that allows JavaScript to run on servers, enabling full-stack JavaScript development.',
        'chatbot': 'A chatbot is an AI-powered program designed to simulate conversation with users, providing automated responses and assistance.',
        'programming': 'Programming is the process of creating instructions for computers to execute. It involves writing code in various languages to solve problems and build applications.',
        'web development': 'Web development involves building websites and web applications using technologies like HTML, CSS, and JavaScript.',
        'machine learning': 'Machine learning is a subset of AI that enables systems to learn and improve from experience without being explicitly programmed.'
    };

    for (const [key, value] of Object.entries(knowledge)) {
        if (topic.includes(key)) {
            return value;
        }
    }

    return `I'd love to tell you about ${topic}, but I don't have specific information on that topic. Try asking about AI, JavaScript, Python, or programming!`;
}

// Rule-based responses
function getRuleBasedResponse(message) {
    const msg = message.toLowerCase();

    const patterns = [
        { pattern: /hello|hi|hey/i, response: 'Hello! How can I assist you today?' },
        { pattern: /how are you/i, response: 'I\'m doing great! Thanks for asking. How can I help you?' },
        { pattern: /your name/i, response: 'I\'m an AI assistant here to help you!' },
        { pattern: /help/i, response: 'I can answer questions, have conversations, and assist with various tasks. What do you need help with?' },
        { pattern: /bye|goodbye/i, response: 'Goodbye! Have a great day!' },
        { pattern: /thank/i, response: 'You\'re welcome! Is there anything else I can help with?' },
        { pattern: /calculate|math|\d+\s*[\+\-\*\/]\s*\d+/i, response: handleMath(message) },
        { pattern: /tell me about/i, response: handleTellMeAbout(message) },
        { pattern: /time/i, response: `The current time is ${new Date().toLocaleTimeString()}.` },
        { pattern: /date/i, response: `Today is ${new Date().toLocaleDateString()}.` },
        { pattern: /weather/i, response: 'I don\'t have access to weather data, but you can check your local weather service!' },
        { pattern: /joke/i, response: 'Why did the programmer quit his job? Because he didn\'t get arrays! 😄' },
    ];

    for (const { pattern, response } of patterns) {
        if (pattern.test(msg)) {
            return new Promise(resolve => {
                setTimeout(() => resolve(response), 500);
            });
        }
    }

    const defaultResponses = [
        'That\'s interesting! Tell me more.',
        'I understand. What else would you like to know?',
        'Could you elaborate on that?',
        'I see. How can I help you with that?',
        'That\'s a good question. Let me think about that.'
    ];

    return new Promise(resolve => {
        setTimeout(() => {
            const response = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
            resolve(response);
        }, 500);
    });
}

// Backend API response
async function getBackendResponse(message) {
    const response = await fetch(config.backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
    });

    if (!response.ok) throw new Error('Backend API error');

    const data = await response.json();
    return data.response;
}

// Gemini API response
async function getGeminiResponse(message) {
    if (!config.apiKey) {
        throw new Error('Please set your Gemini API key in settings');
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${config.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{ text: message }]
            }]
        })
    });

    if (!response.ok) throw new Error('Gemini API error');

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

// OpenAI API response
async function getOpenAIResponse(message) {
    if (!config.apiKey) {
        throw new Error('Please set your OpenAI API key in settings');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: message }]
        })
    });

    if (!response.ok) throw new Error('OpenAI API error');

    const data = await response.json();
    return data.choices[0].message.content;
}

// Initialize
loadSettings();
