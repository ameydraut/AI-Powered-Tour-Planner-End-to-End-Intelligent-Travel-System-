from flask import Flask, request, jsonify
from flask_cors import CORS
from azure.ai.projects import AIProjectClient
from azure.identity import DefaultAzureCredential
from azure.cosmos import CosmosClient
from datetime import datetime
from dotenv import load_dotenv
import traceback
import json
import time
import os

# ==============================
# 🔹 Load Environment Variables
# ==============================

load_dotenv()

app = Flask(__name__)
CORS(app)

# ==============================
# 🔹 Azure AI Agent Setup
# ==============================

client = AIProjectClient(
    credential=DefaultAzureCredential(),
    endpoint="https://ai-day-resource-shreyas.services.ai.azure.com/api/projects/ai_day"
)

AGENT_ID = "asst_E2DwUra4VSWkPz9hmAaKQVAG"

# ==============================
# 🔹 Cosmos DB Setup
# ==============================

COSMOS_ENDPOINT = os.getenv("COSMOS_ENDPOINT")
COSMOS_KEY = os.getenv("COSMOS_KEY")

if not COSMOS_ENDPOINT or not COSMOS_KEY:
    raise Exception("Cosmos DB environment variables not loaded properly.")

cosmos_client = CosmosClient(COSMOS_ENDPOINT, COSMOS_KEY)
database = cosmos_client.get_database_client("TravelAgentDB")
container = database.get_container_client("Sessions")

# ============================================================
# 🔹 CREATE PROFILE ROUTE
# ============================================================

@app.route("/create-profile", methods=["POST"])
def create_profile():
    try:
        data = request.get_json()

        uid = data.get("uid")
        email = data.get("email")
        first_name = data.get("firstName", "")
        last_name = data.get("lastName", "")

        if not uid:
            return jsonify({"error": "UID required"}), 400

        profile_doc = {
            "id": f"profile_{uid}",
            "sessionId": uid,
            "entityType": "userProfile",
            "uid": uid,
            "email": email,
            "firstName": first_name,
            "lastName": last_name,
            "createdAt": datetime.utcnow().isoformat()
        }

        container.upsert_item(profile_doc)
        print("✅ Profile stored for:", uid)

        return jsonify({"status": "profile_created"}), 200

    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to create profile"}), 500


# ============================================================
# 🔹 CHAT ROUTE (WITH HISTORY + LOGGING)
# ============================================================

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()

        message = data.get("message")
        uid = data.get("uid")

        if not message or not uid:
            return jsonify({"reply": "Message and UID required"}), 400

        print("\n📩 Incoming message:", message)
        print("👤 UID:", uid)

        # 🔥 STORE USER MESSAGE
        user_chat_doc = {
            "id": f"chat_user_{uid}_{int(time.time() * 1000)}",
            "sessionId": uid,
            "entityType": "chatMessage",
            "role": "user",
            "content": message,
            "timestamp": datetime.utcnow().isoformat()
        }
        container.upsert_item(user_chat_doc)

        # 🔎 Check if thread exists
        query = list(container.query_items(
            query="""
                SELECT * FROM c
                WHERE c.sessionId=@uid
                AND c.entityType='thread'
            """,
            parameters=[{"name": "@uid", "value": uid}],
            enable_cross_partition_query=True
        ))

        if query:
            thread_id = query[0]["threadId"]
            print("🔁 Existing thread:", thread_id)
        else:
            thread = client.agents.threads.create()
            thread_id = thread.id

            thread_doc = {
                "id": f"thread_{uid}",
                "sessionId": uid,
                "entityType": "thread",
                "threadId": thread_id,
                "createdAt": datetime.utcnow().isoformat()
            }

            container.upsert_item(thread_doc)
            print("🆕 New thread created:", thread_id)

        # Add message to agent
        client.agents.messages.create(
            thread_id=thread_id,
            role="user",
            content=f"""
User UID: {uid}

IMPORTANT:
Use this exact UID as the sessionId when calling any tool.

User request:
{message}
"""
        )

        # Create run
        run = client.agents.runs.create(
            thread_id=thread_id,
            agent_id=AGENT_ID
        )

        # 🔄 Poll run
        while True:
            run = client.agents.runs.get(
                thread_id=thread_id,
                run_id=run.id
            )

            print("🔄 Run status:", run.status)

            if run.status == "requires_action":

                tool_calls = run.required_action.submit_tool_outputs.tool_calls
                tool_outputs = []

                for call in tool_calls:
                    tool_name = call.function.name
                    arguments = json.loads(call.function.arguments)

                    print("🛠 Tool called:", tool_name)
                    print("📥 Original arguments:", arguments)

                    arguments["sessionId"] = uid

                    print("📤 Modified arguments:", arguments)

                    tool_outputs.append({
                        "tool_call_id": call.id,
                        "output": json.dumps(arguments)
                    })

                run = client.agents.runs.submit_tool_outputs(
                    thread_id=thread_id,
                    run_id=run.id,
                    tool_outputs=tool_outputs
                )

            elif run.status in ["queued", "in_progress"]:
                time.sleep(1)
                continue

            elif run.status == "completed":
                print("✅ Run completed")
                break

            elif run.status == "failed":
                print("❌ Run failed:", run.last_error)
                return jsonify({"reply": "Agent execution failed"}), 500

        # 🔎 Get assistant reply
        messages = list(
            client.agents.messages.list(
                thread_id=thread_id,
                order="desc"
            )
        )

        assistant_reply = None

        for msg in messages:
            if msg.role == "assistant" and msg.text_messages:
                assistant_reply = msg.text_messages[0].text.value
                break

        # 🔥 STORE ASSISTANT MESSAGE
        if assistant_reply:
            assistant_chat_doc = {
                "id": f"chat_assistant_{uid}_{int(time.time() * 1000)}",
                "sessionId": uid,
                "entityType": "chatMessage",
                "role": "assistant",
                "content": assistant_reply,
                "timestamp": datetime.utcnow().isoformat()
            }
            container.upsert_item(assistant_chat_doc)

        return jsonify({
            "reply": assistant_reply or "No response",
            "thread_id": thread_id
        })

    except Exception:
        traceback.print_exc()
        return jsonify({"reply": "Internal server error"}), 500


# ============================================================
# 🔹 CHAT HISTORY ROUTE
# ============================================================

@app.route("/chat-history/<uid>", methods=["GET"])
def get_chat_history(uid):
    try:
        items = list(container.query_items(
            query="""
                SELECT * FROM c
                WHERE c.sessionId=@uid
                AND c.entityType='chatMessage'
                ORDER BY c.timestamp ASC
            """,
            parameters=[{"name": "@uid", "value": uid}],
            enable_cross_partition_query=True
        ))

        formatted = [
            {
                "role": item["role"],
                "content": item["content"]
            }
            for item in items
        ]

        print("📜 Chat history loaded for:", uid)

        return jsonify({"messages": formatted})

    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch history"}), 500


# ============================================================
# 🔹 RUN SERVER
# ============================================================

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)