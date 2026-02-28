import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyDrQxkKXP36k5x9wZVVSYPf0UUvsbbdxJg",
  authDomain: "touri-ai.firebaseapp.com",
  projectId: "touri-ai",
  storageBucket: "touri-ai.firebasestorage.app",
  messagingSenderId: "217848357518",
  appId: "1:217848357518:web:aef4e369b86787499b9fdf"
};


const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)