import { useState } from "react";
import { Button, Form, Input, InputNumber, Typography, Card , message } from "antd";
import CountrySelect from "./countrySelect";
import StateSelect from "./stateSelect";
import CitySelect from "./citySelect";
import { Link, useNavigate } from "react-router-dom";

const { Title } = Typography;

const Register = () => {
    const navigate = useNavigate();

  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    age: null,
    country: "",
    state: "",
    city: "",
    password: "",
  });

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
     navigate("/dashboard", {
        replace: true,
        state: {
          user: {
            id: result.userId,
            email: values.email,
            phone: values.phone,
            age: values.age,
            country: values.country,
            state: values.state,
            city: values.city,
          },
        },
      });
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


 {/* Password */}
        <Form.Item
          label="Password"
          name="password"
          rules={[
            {
              required: true,
              message: "Please enter password",
            },
            {
              min: 8,
              message: "Password must be at least 8 characters",
            },
            {
              pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
              message:
                "Include uppercase, lowercase, number and special character",
            },
          ]}
        >
          <Input.Password placeholder="Enter password" />
        </Form.Item>

        {/* Confirm Password */}
        <Form.Item
          label="Confirm Password"
          name="confirmPassword"
          dependencies={["password"]}
          rules={[
            {
              required: true,
              message: "Please confirm password",
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }

                return Promise.reject(
                  new Error("Passwords do not match")
                );
              },
            }),
          ]}
        >
          <Input.Password placeholder="Confirm password" />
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
          <CountrySelect
  value={formData.country}
  onChange={(value) =>
    setFormData({ ...formData, country: value })
  }
/>
        </Form.Item>
 <Form.Item
          label="State"
          name="state"
          rules={[{ required: true, message: "Please enter state" }]}
        >
<StateSelect
  countryName={formData.country}
  value={formData.state}
  onChange={(value) =>
    setFormData({
      ...formData,
      state: value,
    })
  }
/>

        </Form.Item>

       <Form.Item
          label="City"
          name="city"
          rules={[{ required: true, message: "Please enter city" }]}
        >
 <CitySelect
  countryName={formData.country}
  stateName={formData.state}
  value={formData.city}
  onChange={(value) =>
    setFormData({
      ...formData,
      city: value,
    })
  }
/>

        </Form.Item>

      

        <Button type="primary" htmlType="submit" block>
          Register
        </Button>
      </Form>
    </Card>
  );
};

export default Register;