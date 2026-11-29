'use client';
// Force re-compilation for global error boundary
import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="p-8 text-center bg-red-950 min-h-screen text-white">
          <h2>Critical Error</h2>
          <button onClick={() => reset()}>Restart App</button>
        </div>
      </body>
    </html>
  );
}
