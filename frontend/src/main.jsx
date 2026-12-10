import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import "stream-chat-react/dist/css/v2/index.css";
import "./index.css";
import "./store/useThemeStore"; // applies the saved theme to <html> on boot
import App from "./App.jsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {/* Honors the OS "reduce motion" setting for every Framer Motion animation. */}
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);
