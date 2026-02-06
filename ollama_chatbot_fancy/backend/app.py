import json
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)

OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434")

# Simple in-memory conversation store per session (for demo)
conversations = {}

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json() or {}
    session = data.get("session", "default")
    message = data.get("message", "")
    if not message:
        return jsonify({"error": "No message provided"}), 400

    # init conversation list
    conversations.setdefault(session, [])
    # append user message
    conversations[session].append({"role": "user", "content": message})

    # Build payload for Ollama chat endpoint
    payload = {
        "model": "llama2:7b",
        "messages": conversations[session],
        "stream": False
    }

    try:
        resp = requests.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=120)
        resp.raise_for_status()
    except requests.RequestException as e:
        return jsonify({"error": "Failed to reach Ollama API: " + str(e)}), 500

    try:
        data = resp.json()
    except Exception:
        # fallback: return raw text
        return jsonify({"error": "Invalid JSON from Ollama", "raw": resp.text}), 500

    # extract reply depending on response shape
    reply = None
    if isinstance(data, dict):
        # common shape: { choices: [ { message: { content: "..."} } ] }
        choices = data.get("choices")
        if choices and isinstance(choices, list) and len(choices) > 0:
            reply = choices[0].get("message", {}).get("content")
        # sometimes Ollama returns top-level 'result' or 'output'
        if reply is None:
            reply = data.get("result") or data.get("output")
    if reply is None:
        reply = json.dumps(data)

    # save assistant reply to conversation
    conversations[session].append({"role": "assistant", "content": reply})

    return jsonify({"reply": reply})

@app.route("/api/reset", methods=["POST"])
def reset():
    data = request.get_json() or {}
    session = data.get("session", "default")
    conversations.pop(session, None)
    return jsonify({"ok": True})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
