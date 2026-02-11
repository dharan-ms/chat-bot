const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Simple conversation context
const conversations = new Map();

// Rule-based AI logic
function generateResponse(message, userId = 'default') {
    const msg = message.toLowerCase();

    // Get or create conversation history
    if (!conversations.has(userId)) {
        conversations.set(userId, []);
    }
    const history = conversations.get(userId);
    history.push({ role: 'user', content: message });

    // Keep only last 10 messages
    if (history.length > 10) {
        history.shift();
    }

    // Pattern matching with context awareness
    const patterns = [
        { pattern: /hello|hi|hey/i, response: 'Hello! How can I assist you today?' },
        { pattern: /how are you/i, response: 'I\'m functioning well! How can I help you?' },
        { pattern: /your name|who are you/i, response: 'I\'m an AI chatbot assistant built to help answer your questions.' },
        { pattern: /help|what can you do/i, response: 'I can answer questions, have conversations, provide information, and assist with various tasks. What would you like to know?' },
        { pattern: /bye|goodbye|see you/i, response: 'Goodbye! Feel free to come back anytime!' },
        { pattern: /thank|thanks/i, response: 'You\'re welcome! Anything else I can help with?' },
        { pattern: /time/i, response: `The current time is ${new Date().toLocaleTimeString()}.` },
        { pattern: /date|today/i, response: `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.` },
        { pattern: /weather/i, response: 'I don\'t have real-time weather data access, but I recommend checking weather.com or your local weather service!' },
        { pattern: /joke/i, response: getRandomJoke() },
        { pattern: /calculate|math/i, response: handleMath(message) },
        { pattern: /tell me about/i, response: handleTellMeAbout(message) },
    ];

    for (const { pattern, response } of patterns) {
        if (pattern.test(msg)) {
            const botResponse = typeof response === 'function' ? response : response;
            history.push({ role: 'assistant', content: botResponse });
            return botResponse;
        }
    }

    // Context-aware default responses
    const defaultResponses = [
        'That\'s interesting! Could you tell me more?',
        'I understand. What would you like to know about that?',
        'Could you elaborate on that? I\'d like to help better.',
        'I see. How can I assist you with that?',
        'That\'s a good point. What else would you like to discuss?',
        'I\'m here to help! What specific information do you need?'
    ];

    const response = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    history.push({ role: 'assistant', content: response });
    return response;
}

function getRandomJoke() {
    const jokes = [
        'Why did the programmer quit his job? Because he didn\'t get arrays! 😄',
        'Why do programmers prefer dark mode? Because light attracts bugs! 🐛',
        'How many programmers does it take to change a light bulb? None, that\'s a hardware problem! 💡',
        'Why did the developer go broke? Because he used up all his cache! 💰',
        'What\'s a programmer\'s favorite hangout place? The Foo Bar! 🍺'
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
}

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
    return 'I can help with simple calculations! Try asking something like "calculate 5 + 3"';
}

function handleTellMeAbout(message) {
    const topic = message.toLowerCase().replace(/tell me about/i, '').trim();

    const knowledge = {
        'ai': 'AI (Artificial Intelligence) refers to computer systems that can perform tasks that typically require human intelligence, such as learning, reasoning, and problem-solving.',
        'javascript': 'JavaScript is a versatile programming language primarily used for web development. It runs in browsers and on servers (Node.js).',
        'python': 'Python is a high-level, interpreted programming language known for its simplicity and readability. It\'s widely used in data science, AI, and web development.',
        'node': 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine that allows JavaScript to run on servers, enabling full-stack JavaScript development.',
        'chatbot': 'A chatbot is an AI-powered program designed to simulate conversation with users, providing automated responses and assistance.'
    };

    for (const [key, value] of Object.entries(knowledge)) {
        if (topic.includes(key)) {
            return value;
        }
    }

    return `I'd love to tell you about ${topic}, but I don't have specific information on that topic. Could you ask something else?`;
}

// API endpoint
app.post('/api/chat', (req, res) => {
    const { message, userId } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    const response = generateResponse(message, userId);

    res.json({
        response,
        timestamp: new Date().toISOString()
    });
});

// Get conversation history
app.get('/api/history/:userId', (req, res) => {
    const { userId } = req.params;
    const history = conversations.get(userId) || [];
    res.json({ history });
});

// Clear conversation history
app.delete('/api/history/:userId', (req, res) => {
    const { userId } = req.params;
    conversations.delete(userId);
    res.json({ message: 'History cleared' });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🤖 Chatbot server running on http://localhost:${PORT}`);
    console.log(`📡 API endpoint: http://localhost:${PORT}/api/chat`);
});
