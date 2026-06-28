import type { Metadata } from "next";
import "@/styles/globals.css";
import { GameProvider } from "@/lib/game/state";

export const metadata: Metadata = {
  title: "WHO ARE YOU",
  description: "Three.js atmosphere starter for a psychological game"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
