import React from "react";
import {
  Card,
  Button,
  Typography,
  Descriptions,
  message,
} from "antd";
import { useLocation, useNavigate } from "react-router-dom";

const { Title } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = location.state?.user;

  React.useEffect(() => {
    if (!user) {
      message.warning("Please login or register first");
      navigate("/login", { replace: true });
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    message.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-page">
      <Card className="dashboard-card">
        <div className="dashboard-header">
          <Title level={2}>Dashboard</Title>

          <Button danger onClick={handleLogout}>
            Logout
          </Button>
        </div>

        <Title level={4}>
          Welcome, {user.email}!
        </Title>

        <Descriptions bordered column={1}>
          <Descriptions.Item label="User ID">
            {user.id}
          </Descriptions.Item>

          <Descriptions.Item label="Email">
            {user.email}
          </Descriptions.Item>

          <Descriptions.Item label="Phone">
            {user.phone || "Not available"}
          </Descriptions.Item>

          <Descriptions.Item label="Age">
            {user.age || "Not available"}
          </Descriptions.Item>

          <Descriptions.Item label="Country">
            {user.country || "Not available"}
          </Descriptions.Item>

          <Descriptions.Item label="State">
            {user.state || "Not available"}
          </Descriptions.Item>

          <Descriptions.Item label="City">
            {user.city || "Not available"}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default Dashboard;