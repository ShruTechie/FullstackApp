import React from "react";
import { createRoot } from "react-dom/client";
import Register from "./register";

const rootEl = document.getElementById("root");

if (!rootEl) {
  throw new Error("Root element not found");
}

const App = () => {
  return (
    <div>
      <h1>Full Stack App</h1>
      <Register />
    </div>
  );
};

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);