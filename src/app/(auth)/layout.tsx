import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
};

/**
 * Auth layout — no sidebar, centered content.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      {children}
    </div>
  );
}
