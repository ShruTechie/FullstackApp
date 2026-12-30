
import React, { useState } from "react";
import { Card, Typography, Input, Button, Form, message } from "antd";

const { Title } = Typography;

const API_URL = "https://fullstackapp-api-ei3g.onrender.com";

const AuthCheck: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleCheck = async (values: { email: string }) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/auth/check-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        message.error(data.message || "Unable to check user");
        return;
      }

      if (data.exists) {
        message.success("Email is already registered");
      } else {
        message.info("Email is not registered");
      }
    } catch (error) {
      console.error("Auth check error:", error);
      message.error("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 450, margin: "40px auto" }}>
      <Title level={3}>Check User</Title>

      <Form layout="vertical" onFinish={handleCheck}>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Please enter email" },
            { type: "email", message: "Enter valid email" },
          ]}
        >
          <Input />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={loading} block>
          Check Email
        </Button>
      </Form>
    </Card>
  );
};

export default AuthCheck;
