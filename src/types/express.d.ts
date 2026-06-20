// src/types/express.d.ts
import * as express from 'express'; // Required to safely reference global modules

declare global {
  namespace Express {
    interface Request {
      tenant: string; // Adds the strict custom string property globally
    }
  }
}
