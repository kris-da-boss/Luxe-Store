import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import storeConfig from "./config/storeConfig";
import applyTheme from "./config/applyTheme";
import "./index.css";

// Apply brand colours and page title BEFORE the first render
applyTheme(storeConfig);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
