import React from "react";
import { Button, Form, Input, InputNumber, Typography, Card , message } from "antd";

const { Title } = Typography;

const Register = () => {
  const handleRegister = async (values: any) => {
  try {
    const response = await fetch("https://fullstackapp-api-ei3g.onrender.com/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Registration failed");
    }

    message.success("User registered successfully!");
    console.log("API response:", result);
  } catch (error) {
    console.error("Registration error:", error);
    message.error(
      error instanceof Error ? error.message : "Failed to register user"
    );
  }
};

  return (
    <Card style={{ maxWidth: 500, margin: "40px auto" }}>
      <Title level={2} style={{ textAlign: "center" }}>
        Create Account
      </Title>

      <Form layout="vertical" onFinish={handleRegister}>
        <Form.Item
          label="Phone"
          name="phone"
          rules={[{ required: true, message: "Please enter phone number" }]}
        >
          <Input placeholder="Enter phone number..." />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Please enter email" },
            { type: "email", message: "Enter a valid email" },
          ]}
        >
          <Input placeholder="Enter email" />
        </Form.Item>

        <Form.Item
          label="Age"
          name="age"
          rules={[{ required: true, message: "Please enter age" }]}
        >
          <InputNumber style={{ width: "100%" }} min={1} max={120} />
        </Form.Item>

        <Form.Item
          label="Country"
          name="country"
          rules={[{ required: true, message: "Please enter country" }]}
        >
          <Input placeholder="Enter country" />
        </Form.Item>

        <Form.Item
          label="State"
          name="state"
          rules={[{ required: true, message: "Please enter state" }]}
        >
          <Input placeholder="Enter state" />
        </Form.Item>

        <Form.Item
          label="City"
          name="city"
          rules={[{ required: true, message: "Please enter city" }]}
        >
          <Input placeholder="Enter city" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block>
          Register
        </Button>
      </Form>
    </Card>
  );
};

export default Register;