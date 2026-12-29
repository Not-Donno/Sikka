import "./globals.css";
import AppShell from "@/components/app-shell";
export const metadata = {
title: "Sikka",
description: "A clearer view of your money.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
return (
<html lang="en">
  <body>
    <AppShell>
      {children}</AppShell>
    </body>
  </html>
  );
  }
