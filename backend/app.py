
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from dotenv import load_dotenv
import os

# Load .env from backend folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# Import knowledge base
from knowledge_base import KB_DOCS, KB_CONTEXT

app = Flask(__name__)
CORS(app)

# Read API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found. Check your .env file.")

# Initialize Gemini
client = genai.Client(api_key=api_key)

# System instructions
SYSTEM_PROMPT = """
You are a course assistant.

STRICT RULES:
1. Answer questions ONLY using the supplied course documents.
2. Do not use your general knowledge or information from the internet.
3. If the answer is not present in the documents, respond:
   "This is not mentioned in the course documents."
4. If documents contradict each other, prefer the latest applicable document.
5. Mention the filename of the document used whenever possible.
6. Do not invent facts, answers, dates, or course policies.
7. You may explain or simplify concepts, but the explanation must be
   based entirely on the supplied documents.
"""

# Display KB status
print("\n========== KNOWLEDGE BASE STATUS ==========")
print(f"Documents loaded: {len(KB_DOCS)}")

for doc in KB_DOCS:
    print(f"Loaded: {doc.name}")

print("========================================\n")


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "Backend is running!",
        "knowledge_base_loaded": True,
        "documents_loaded": len(KB_DOCS)
    })


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()

    message = data.get("message", "")
    history = data.get("history", [])

    if not message.strip():
        return jsonify({"error": "Message cannot be empty"}), 400

    # Combine instructions + course documents + question
    prompt = f"""
{SYSTEM_PROMPT}

COURSE KNOWLEDGE BASE:
{KB_CONTEXT}

STUDENT QUESTION:
{message}
"""

    try:
        chat_session = client.chats.create(
            model="gemini-3.5-flash-lite",
            history=history
        )

        response = chat_session.send_message(prompt)

        return jsonify({
            "reply": response.text,
            "knowledge_base_loaded": True,
            "documents_loaded": len(KB_DOCS)
        })

    except Exception as e:
        print("Gemini error:", e)
        return jsonify({
            "error": "Failed to generate response"
        }), 500


if __name__ == "__main__":
    app.run(port=5000, debug=True)
