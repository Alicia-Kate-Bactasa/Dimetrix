"use client";
import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";
import { Button } from "@/components/ui";

// Renders only when the server has Google credentials configured.
export default function GoogleSignInButton({ callbackUrl = "/dashboard" }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    getProviders().then((providers) => setEnabled(Boolean(providers?.google)));
  }, []);

  if (!enabled) return null;

  return (
    <div className="mb-4">
      <Button
        type="button"
        variant="outline"
        className="w-full h-12 font-medium"
        onClick={() => signIn("google", { callbackUrl })}
      >
        <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.500-.2-2.200H12v4.200h5.9a5 5 0 0 1-2.2 3.300v2.800h3.6c2.1-1.900 3.3-4.800 3.300-8.100z" />
          <path fill="#34A853" d="M12 23c3 0 5.400-1 7.300-2.600l-3.6-2.800c-1 .7-2.2 1.100-3.7 1.100-2.900 0-5.300-1.900-6.200-4.500H2.100v2.800A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.8 14.2a6.600 6.600 0 0 1 0-4.200V7.1H2.100a11 11 0 0 0 0 9.900z" />
          <path fill="#EA4335" d="M12 5.4c1.600 0 3.100.6 4.200 1.700l3.2-3.2A11 11 0 0 0 2.100 7.1l3.7 2.900C6.7 7.3 9.100 5.400 12 5.400z" />
        </svg>
        Continue with Google
      </Button>
      <div className="flex items-center gap-3 mt-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
