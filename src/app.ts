/*
 * =========================================================================================
 *  CORE ENGINE FILE - DO NOT MODIFY
 * =========================================================================================
 *
 * This file sets up the Express server, middleware, and routes.
 * It initializes the Daemo Engine and connects your Agent to the platform.
 *
 * For most use cases, you do NOT need to touch this file.
 * Customization should happen in the 'src/services' directory.
 * =========================================================================================
 */

import express, { Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import { configDotenv } from "dotenv";

// Load environment variables
configDotenv();

async function startServer() {
  try {
    // Create a new express application instance
    const app = express();

    // Logging middleware
    app.use(morgan("dev"));

    // Add CORS middleware
    app.use(cors());

    // Middleware to parse JSON and URL-encoded bodies
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Define the root path with a greeting message
    app.get("/", (_: Request, res: Response) => {
      res.json({
        message: "Welcome to Capitalism simulator!",
      });
    });

    // Define test endpoint with a greeting message
    app.get("/hello/:name", (req: Request, res: Response) => {
      res.json({ message: `Hello ${req.params.name ?? "World"}!` });
    });

    // Set the network port
    const port = process.env.PORT || 5000;

    // Start the Express server
    app.listen(port, () => {
      console.log(`The server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error starting service:\n", error);
    process.exit(1);
  }
}

startServer();
