# AI Chatbot

A modern, multi-mode chatbot with beautiful UI and multiple backend options.

## Features

✅ **4 Operating Modes:**
- **Rule-based** - Offline pattern matching (no API needed)
- **Backend API** - Node.js server with conversation context
- **Gemini AI** - Google's Gemini API integration
- **OpenAI** - ChatGPT API integration

✅ **Modern UI:**
- Dark/Light theme toggle
- Smooth animations
- Typing indicators
- Responsive design
- Message timestamps

✅ **Smart Features:**
- Conversation history
- Context awareness
- Math calculations
- Time/date queries
- Jokes and more

## Quick Start

### 1. Web UI Only (Rule-based - No Installation)
```bash
# Just open index.html in your browser
open index.html
```

### 2. With Backend Server
```bash
# Install dependencies
npm install

# Start server
npm start

# Open http://localhost:3000 in browser
```

### 3. With AI APIs

**For Gemini:**
1. Get API key from https://makersuite.google.com/app/apikey
2. Open settings in the chatbot
3. Select "Gemini AI" mode
4. Enter your API key

**For OpenAI:**
1. Get API key from https://platform.openai.com/api-keys
2. Open settings in the chatbot
3. Select "OpenAI" mode
4. Enter your API key

## Usage

### Frontend (Browser)
1. Open `index.html`
2. Click settings ⚙️ to choose mode
3. Start chatting!

### Backend API
```bash
# Send message
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!", "userId": "user123"}'

# Get history
curl http://localhost:3000/api/history/user123

# Clear history
curl -X DELETE http://localhost:3000/api/history/user123
```

## File Structure
```
chat bot 1/
├── index.html      # Main UI
├── style.css       # Styling
├── app.js          # Frontend logic
├── server.js       # Backend API
├── package.json    # Dependencies
└── README.md       # This file
```

## Customization

### Add New Patterns (Rule-based)
Edit `app.js` or `server.js`:
```javascript
{ pattern: /your pattern/i, response: 'Your response' }
```

### Change Theme Colors
Edit `style.css`:
```css
:root {
    --primary: #6366f1;  /* Change this */
}
```

## API Endpoints

- `POST /api/chat` - Send message
- `GET /api/history/:userId` - Get conversation history
- `DELETE /api/history/:userId` - Clear history
- `GET /api/health` - Health check

## Technologies

- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Backend:** Node.js, Express
- **APIs:** Gemini AI, OpenAI

## License

MIT
