import { Toaster } from "react-hot-toast";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <>
      <Dashboard />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface-2)",
            color: "var(--text)",
            border: "1px solid var(--border-light)",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            borderRadius: 10,
          },
          success: {
            iconTheme: { primary: "#22c55e", secondary: "transparent" },
          },
          error: {
            iconTheme: { primary: "#ef4444", secondary: "transparent" },
          },
        }}
      />
    </>
  );
}
