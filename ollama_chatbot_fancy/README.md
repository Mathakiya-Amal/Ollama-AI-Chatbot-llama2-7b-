# Ollama LLaMA2 Chatbot — Fancy Flask + HTML/JS Frontend

This package contains a lightweight **Flask** backend that proxies to your local **Ollama** instance (llama2:7b) and a **fancy HTML/CSS/JS** frontend with typing animations.

## What is included
- `backend/app.py` : Flask server with `/api/chat` and `/api/reset`
- `backend/requirements.txt` : Python dependencies
- `frontend/index.html`, `frontend/style.css`, `frontend/script.js` : Client UI

**Note**: This ZIP does NOT include the LLaMA model weights. You must install Ollama and pull the model yourself.

## Prerequisites
- Ollama installed and running locally: https://ollama.com
- Pull the model:
  ```
  ollama pull llama2:7b
  ```
- Ensure Ollama server / API is available at `http://localhost:11434`

- Python 3.10+ (3.13 is fine) and pip

## Setup & Run

1. Start Ollama & the model (desktop app or CLI). For CLI:
   ```
   ollama run llama2:7b
   ```

2. Start the backend:
   ```
   cd backend
   python -m venv venv
   source venv/bin/activate   # or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   python app.py
   ```
   Backend runs at `http://0.0.0.0:5000`

3. Open the frontend:
   - Open `frontend/index.html` in a browser (file://) OR serve it via a simple HTTP server:
     ```
     cd frontend
     python -m http.server 8000
     ```
     then visit `http://localhost:8000`

4. Chat
   - Type into the input box and press Enter or Send. The UI displays typing animation as the model reply is typed out.

## Notes & Troubleshooting
- If you get CORS or network errors, ensure the Flask backend is running and accessible from the frontend.
- If Ollama returns errors, verify `ollama ps` and your model name.
- For production, secure the backend and do NOT expose Ollama to the public internet directly.

## Customization ideas
- Add streaming support (the frontend can then show partial tokens).
- Add session-based storage, authentication, or a UI for system prompts.

Enjoy — run the backend and open the frontend to chat locally with your LLaMA2 model!
