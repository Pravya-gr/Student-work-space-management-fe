// import { StrictMode } from "react";
// import { createRoot } from "react-dom/client";
// import App from "./App.jsx";

// createRoot(document.getElementById("root")).render(
//   <StrictMode>
//     <App />
//   </StrictMode>
// );
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import App from "./App.jsx";
import { AppProvider } from "./context/AppContext";

createRoot(document.getElementById("root")).render(
  // <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  // </StrictMode>
);