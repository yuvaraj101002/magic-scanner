// Express Request augmentation: resolveOwner attaches the (placeholder) owner id.
import 'express';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      ownerId?: string;
    }
  }
}

export {};
