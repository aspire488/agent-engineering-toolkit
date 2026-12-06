import { ConvexProvider, ConvexReactClient } from "convex/react";
import { createRoot } from "react-dom/client";
import App from "./App";

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const root = createRoot(document.getElementById("root")!);

root.render(
  url ? (
    <ConvexProvider client={new ConvexReactClient(url)}>
      <App />
    </ConvexProvider>
  ) : (
    <p>VITE_CONVEX_URL is not set. Run `npx convex dev` (writes .env.local), then restart Vite.</p>
  ),
);
