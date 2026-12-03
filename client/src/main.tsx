import { createRoot } from "react-dom/client";
import "@mittwald/flow-react-components/all.css";
import "./global.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
