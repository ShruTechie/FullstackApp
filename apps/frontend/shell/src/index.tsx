import React from "react";
import { createRoot } from "react-dom/client";
import Register from "./register";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./login";
import AuthCheck from "./authCheck";

const rootEl = document.getElementById("root");

if (!rootEl) {
  throw new Error("Root element not found");
}

const App = () => {
  return (
    <div>
      <h1>Full Stack App</h1>
       <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthCheck />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
    </div>
  );
};

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);