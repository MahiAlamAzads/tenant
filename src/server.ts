import "dotenv/config";
import express from "express";
// Strict verbatimModuleSyntax requires explicit 'type' for type definitions
import type { Application, Request, Response, NextFunction } from "express";
import { prisma } from "./lib/prisma.js";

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
app.get("/", async (req: Request, res: Response) => {
  console.log("Tenant:", req.tenant);

  try {
    // Main domain -> landing page
    if (!req.tenant || req.tenant === "default") {
      return res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Portfolio SaaS</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
              font-family: Inter, Arial, sans-serif;
            }

            body {
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              background: linear-gradient(135deg, #2563eb, #7c3aed);
              color: white;
            }

            .container {
              max-width: 800px;
              text-align: center;
              padding: 2rem;
            }

            h1 {
              font-size: 3rem;
              margin-bottom: 1rem;
            }

            p {
              font-size: 1.2rem;
              opacity: 0.9;
              margin-bottom: 2rem;
              line-height: 1.6;
            }

            .btn {
              display: inline-block;
              padding: 14px 28px;
              background: white;
              color: #2563eb;
              text-decoration: none;
              border-radius: 10px;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Create Your Portfolio Website</h1>

            <p>
              Get your own professional portfolio website with a custom subdomain.
              Showcase your projects, skills, and experience in minutes.
            </p>

            <a href="/register" class="btn">
              Get Your Portfolio
            </a>
          </div>
        </body>
        </html>
      `);
    }

    // Tenant portfolio
    const tenant = await prisma.user.findUnique({
      where: {
        username: req.tenant,
      },
    });

    if (!tenant) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial; text-align:center; padding-top:100px;">
          <h1>404</h1>
          <p>Tenant "${req.tenant}" not found.</p>
        </body>
        </html>
      `);
    }

    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${tenant.name}'s Portfolio</title>
      </head>
      <body style="font-family: Arial; text-align:center; padding-top:100px;">
        <h1>Welcome to ${tenant.name}'s Portfolio</h1>

        <p><strong>Username:</strong> ${tenant.username}</p>
        <p><strong>Name:</strong> ${tenant.name}</p>
        <p><strong>Email:</strong> ${tenant.email}</p>
      </body>
      </html>
    `);
  } catch (error) {
    console.error(error);

    return res.status(500).send(`
      <h1>500</h1>
      <p>Internal Server Error</p>
    `);
  }
});

app.get("/register", (_req: Request, res: Response) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Register</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: Inter, Arial, sans-serif;
        }

        body {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: linear-gradient(135deg, #2563eb, #7c3aed);
        }

        .card {
          background: white;
          width: 100%;
          max-width: 450px;
          padding: 2rem;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }

        h1 {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        label {
          display: block;
          margin-bottom: 0.4rem;
          font-weight: 600;
        }

        input {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }

        button {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-size: 16px;
          cursor: pointer;
        }

        button:hover {
          background: #1d4ed8;
        }

        .login-link {
          text-align: center;
          margin-top: 1rem;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Create Portfolio</h1>

        <form method="POST" action="/register">
          <div class="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              required
            />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="john@example.com"
              required
            />
          </div>

          <div class="form-group">
            <label>Portfolio URL</label>
            <input
              type="text"
              name="username"
              placeholder="john-doe"
              required
            />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="********"
              required
            />
          </div>

          <button type="submit">
            Create Portfolio
          </button>
        </form>

        <div class="login-link">
          Already have an account?
          <a href="/login">Login</a>
        </div>
      </div>
    </body>
    </html>
  `);
});
app.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, username, password } = req.body;

    if (!name || !email || !username || !password) {
      return res.status(400).send("All fields are required");
    }

    // Check if username already exists
    const existingTenant = await prisma.user.findUnique({
      where: { username: username },
    });
    console.log("Existing tenant check for slug:", username, existingTenant);
    if (existingTenant) {
      return res.status(400).send("Portfolio URL already taken");
    }

    const createTenant = await prisma.user.create({
      data: {
        name,
        email,
        username,
        password,
      },
    });
    console.log("Created tenant:", createTenant);

    // Create tenant/portfolio
    // await prisma.tenant.create({
    //   data: {
    //     name: username,
    //     slug: username,
    //     ownerId: user.id
    //   }
    // });

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Success</title>
      </head>
      <body style="font-family: Arial; text-align:center; padding-top:100px;">
        <h1>🎉 Portfolio Created Successfully!</h1>
        <p>Your portfolio URL:</p>
        <h2>http://${username}.${process.env.DOMAIN_NAME}</h2>

        <br />

        <a href="/login">
          Login Now
        </a>
      </body>
      </html>
    `);
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/login", (_req: Request, res: Response) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Login</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: Arial, sans-serif;
        }

        body {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: #f4f4f5;
        }

        .card {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          width: 100%;
          max-width: 400px;
        }

        h1 {
          text-align: center;
          margin-bottom: 0.5rem;
        }

        p {
          text-align: center;
          color: #666;
          margin-bottom: 1.5rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        label {
          display: block;
          margin-bottom: 0.4rem;
          font-weight: 600;
        }

        input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          outline: none;
        }

        input:focus {
          border-color: #2563eb;
        }

        button {
          width: 100%;
          padding: 0.8rem;
          border: none;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-size: 1rem;
          cursor: pointer;
        }

        button:hover {
          background: #1d4ed8;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Login</h1>
        <p>Please enter your credentials to access your dashboard.</p>

        <form method="POST" action="/login">
          <div class="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit">Sign In</button>
        </form>
      </div>
    </body>
    </html>
  `);
});
app.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email and password are required");
    }

    // Find user
    // Replace with your Prisma query
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    console.log("User login attempt for email:", email, "Found user:", user);

    if (!user) {
      return res.status(401).send("Invalid email or password");
    }

    // Verify password
    const isValidPassword = user.password === password; // Replace with proper password hashing and verification

    if (!isValidPassword) {
      return res.status(401).send("Invalid email or password");
    }

    // Create session/JWT here
    // Example:
    //
    // const token = jwt.sign(
    //   {
    //     userId: user.id,
    //     tenantId: user.tenantId
    //   },
    //   process.env.JWT_SECRET!,
    //   {
    //     expiresIn: "7d"
    //   }
    // );
    //
    // res.cookie("token", token, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === "production"
    // });

    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Login Success</title>
      </head>
      <body style="font-family: Arial; text-align:center; padding-top:100px;">
        <h1>✅ Login Successful</h1>

        <p>Welcome back, ${user.name}</p>

        <p>
          Tenant:
         <a href="http://${user.username}.${process.env.DOMAIN_NAME}">
            ${user.username}.${process.env.DOMAIN_NAME}
         </a>
        </p>

        <br />

        <a href="/dashboard">
          Go To Dashboard
        </a>
      </body>
      </html>
    `);
  } catch (error) {
    console.error(error);

    return res.status(500).send(`
      <h1>500</h1>
      <p>Internal Server Error</p>
    `);
  }
});

// Centralized Stricter Typechecking Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled System Error Exception:", err.stack);
  res
    .status(500)
    .json({ error: "Internal Server Error", details: err.message });
});

export default app;
