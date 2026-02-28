import { useEffect, useState } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

import ChatWindow from "./components/ChatWindow";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  // ✅ If user is logged in → show chat
  if (user) {
    return <ChatWindow user={user} />;
  }

  // ✅ If not logged in → show auth page
  return (
    <div className="auth-container">
      <div className="auth-card">
        {showRegister ? (
          <>
            <Register />
            <p className="switch-text">
              Already have an account?{" "}
              <span onClick={() => setShowRegister(false)}>
                Login
              </span>
            </p>
          </>
        ) : (
          <>
            <Login />
            <p className="switch-text">
              Don’t have an account?{" "}
              <span onClick={() => setShowRegister(true)}>
                Register
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default App;