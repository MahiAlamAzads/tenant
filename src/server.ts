import express from "express";
// Strict verbatimModuleSyntax requires explicit 'type' for type definitions
import type { Application, Request, Response, NextFunction } from "express";

const app: Application = express();

// Global Middleware Layers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, res: Response, next: NextFunction) => {
  const host = req.get("host");
  console.log(`Incoming request for host: ${host}`);
  const subdomain = host?.split(".")[0];
  //   we will check if subdomain/tenant exist in the database or not, if not we will return 404
  
  console.log(`Subdomain extracted: ${subdomain}`);
  req.tenant = subdomain || "default";
  next();
});

// Core API Health Route
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "UP", message: "Tenant system healthy." });
});

// Example Multi-Tenant Fallback Routing Boundary
app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Welcome to the Multi-Tenant Core API Portal." });
});

// Centralized Stricter Typechecking Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled System Error Exception:", err.stack);
  res
    .status(500)
    .json({ error: "Internal Server Error", details: err.message });
});

export default app;
