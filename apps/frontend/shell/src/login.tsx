
import React from "react";
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  message,
} from "antd";
import { Link, useNavigate } from "react-router-dom";

const { Title } = Typography;

interface LoginValues {
  email: string;
  password: string;
}

const API_URL = "https://fullstackapp-api-ei3g.onrender.com";

const Login: React.FC = () => {
  const navigate = useNavigate();

  const handleLogin = async (values: LoginValues) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        message.error(data.message || "Login failed");
        return;
      }

      message.success("Login successful!");

      navigate("/dashboard", {
        replace: true,
        state: {
          user: data.user,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      message.error("Unable to connect to server");
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card">
        <Title level={2}>Login</Title>

        <Form layout="vertical" onFinish={handleLogin} autoComplete="off">
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Login
            </Button>
          </Form.Item>
        </Form>
<div style={{ textAlign: "right", marginBottom: 16 }}>
  <Link to="/forgot-password">Forgot Password?</Link>
</div>
        <div>
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </Card>
    </div>
  );
};

export default Login;
