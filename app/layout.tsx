import type { Metadata } from "next";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  Show,
  UserButton,
} from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "IG AI Studio",
  description: "AI-assisted Instagram content, start to publish.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html lang="en">
        <body className="bg-neutral-50 text-neutral-900">
          <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
            <a href="/" className="font-semibold tracking-tight">
              IG AI Studio
            </a>
            <Show when="signed-out">
              <div className="flex gap-3">
                <SignInButton mode="modal" />
                <SignUpButton mode="modal" />
              </div>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </header>
          <main className="max-w-3xl mx-auto px-6 py-10">{children}</main>
          <p className="text-center text-sm text-gray-500 py-4">
  Developed by Alkama
</p>
        </body>
      </html>
    </ClerkProvider>
  );
}