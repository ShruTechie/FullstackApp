
import React, { useState } from "react";
import { Input, Button, message } from "antd";
import { useNavigate } from "react-router-dom";

const API_URL =
  "https://fullstackapp-api-ei3g.onrender.com/api/auth/check-user";

const AuthCheck: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleContinue = async () => {
    if (!email.trim()) {
      message.error("Please enter your email");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to check user");
      }

      const data = await response.json();

      if (data.exists) {
        navigate("/login", {
          state: { email: email.trim() },
        });
      } else {
        navigate("/register", {
          state: { email: email.trim() },
        });
      }
    } catch (error) {
      console.error("User check failed:", error);
      message.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto" }}>
      <h2>Login or Sign Up</h2>

      <Input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onPressEnter={handleContinue}
      />

      <Button
        type="primary"
        block
        style={{ marginTop: 16 }}
        loading={loading}
        onClick={handleContinue}
      >
        Continue
      </Button>
    </div>
  );
};

export default AuthCheck;
