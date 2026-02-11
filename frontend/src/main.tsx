import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "@/lib/api-testing-utils"; // Import untuk testing di console

createRoot(document.getElementById("root")!).render(<App />);
