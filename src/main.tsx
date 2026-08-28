import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { BrainFlowProvider } from "./context/BrainFlowContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <BrainFlowProvider>
        <App />
      </BrainFlowProvider>
    </BrowserRouter>
  </StrictMode>,
);
