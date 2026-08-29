import express, { Express, NextFunction, Request, Response } from 'express';
import { carbonRouter } from './routes/carbon.routes';

// Caps the JSON request body to prevent abusive/oversized payloads.
const JSON_BODY_SIZE_LIMIT = '10kb';
const DEFAULT_PORT = 3000;

export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: JSON_BODY_SIZE_LIMIT }));

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/carbon', carbonRouter);

  // Handles malformed JSON / oversized bodies raised by express.json()
  // before they reach any route, returning a controlled 400 instead of
  // Express's default HTML error page (which can leak stack details).
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds the allowed size.' });
      return;
    }

    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ code: 'INVALID_JSON', message: 'Request body must be valid JSON.' });
      return;
    }

    next(err);
  });

  // Final fallback: never expose stack traces to the client.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' });
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT) || DEFAULT_PORT;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Carbon Tracker Service listening on port ${port}`);
  });
}
