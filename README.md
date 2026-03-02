🚀 AI-Powered Tour Planner
End-to-End Intelligent Travel System

An AI-driven full-stack travel planning platform that allows users to:

✈️ Search & price flights

🏨 Book hotels

🗺 Discover tourist attractions

📧 Receive automated booking confirmations

💬 Interact with an AI travel assistant

Built with modern cloud architecture and secure environment handling.

```markdown
## 🏗️ System Architecture

```mermaid
flowchart TD

    A[User Browser] --> B[React Frontend - Vite]
    B --> C[Flask Backend API]

    C --> D[Azure AI Agent - Orchestration]

    D --> E[Azure Logic Apps]
    D --> F[Cosmos DB]
    D --> G[Overpass API]

    E --> H[Flight Booking Workflow]
    E --> I[Hotel Booking Workflow]
    E --> J[Outlook Email Automation]

    F --> K[Session Storage]
    F --> L[Booking Data Storage]
  ```
🛠️ Tech Stack
Frontend

React (Vite)

Firebase Authentication

Firestore

Tailwind CSS

Backend

Flask (Python)

Azure AI Agent

REST APIs

Cloud & Integrations

Azure Logic Apps

Azure Cosmos DB

Outlook Connector (Email automation)

Amadeus API (Flight data)

Overpass API (OpenStreetMap attractions)

Firebase

✨ Key Features
🤖 AI Travel Assistant

Natural language interaction

Multi-step orchestration

Tool-based workflow execution

✈️ Flight Search & Pricing

Flight offers retrieval

Pricing validation

Booking reference generation

Cosmos DB persistence

🏨 Hotel Booking Flow

Hotel search

Profile retrieval

Booking document creation

Email confirmation

🗺 Tourist Attractions

Real-time attraction discovery

Uses Overpass API (OpenStreetMap)

📧 Automated Email Confirmation

Outlook connector

Dynamic booking details

Reference ID generation

🔐 Security & Environment Management

This project follows proper secret management practices.

🔄 API Key Rotation

During development, a Firebase API key was accidentally committed.
The issue was handled professionally:

Exposed key was immediately deleted in Google Cloud

New key generated from Firebase Console

API key moved to environment variable

.env file added to .gitignore

Repository cleaned and updated

✅ Secure Configuration

firebase.js now uses:

apiKey: import.meta.env.VITE_FIREBASE_API_KEY

Environment variables are stored locally in:

frontend/.env

Example:

VITE_FIREBASE_API_KEY=your_firebase_key_here

.env is ignored by Git to prevent secret leaks.

🗄️ Database Design (Cosmos DB)

Documents stored include:

User session

Flight search results

Hotel bookings

Booking references

Conversation history

User profile data

Example document types:

flightSearch

hotelBooking

userProfile

🚀 How To Run Locally

1️⃣ Clone Repository

git clone https://github.com/ameydraut/AI-Powered-Tour-Planner-End-to-End-Intelligent-Travel-System-.git

cd AI-Powered-Tour-Planner-End-to-End-Intelligent-Travel-System-

2️⃣ Setup Frontend

cd frontend

npm install

Create .env file:

VITE_FIREBASE_API_KEY=your_key_here

Run:

npm run dev
3️⃣ Setup Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python agent_service.py
🧠 AI Orchestration Logic

The Azure AI Agent:

Interprets user intent

Decides which tool to call

Triggers Logic Apps

Retrieves stored session data

Generates structured responses

Multi-step flow example:

User selects flight

Agent retrieves session

Calls pricing tool

Stores booking in Cosmos DB

Sends confirmation email

📊 System Capabilities

Stateful conversation tracking

Multi-service orchestration

Persistent storage

Secure environment handling

Cloud-native architecture

Event-driven workflows

## 🎥 Demo Video  
Watch the full system demonstration here:  
https://youtu.be/62OKLgoclTY

👨‍💻 Author

Amey Raut
Final Year IT Engineering Student
Cloud & AI Systems Enthusiast

📌 Why This Project Stands Out

Real cloud architecture

AI-driven orchestration

Production-level secret handling

Multi-service integration

End-to-end booking simulation
Clean GitHub hygiene
