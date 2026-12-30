
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Register from "./register";
import Login from "./login";
import AuthCheck from "./authCheck";
import Dashboard from "./dashboard";

// @ts-expect-error CSS imports are handled by the frontend bundler.
import "./app.css";
import ForgotPassword from "./forgotPassword";

const rootEl = document.getElementById("root");

if (!rootEl) {
  throw new Error("Root element not found");
}

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div>
        <h1>Full Stack App</h1>

        <Routes>
          <Route path="/auth" element={<AuthCheck />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
