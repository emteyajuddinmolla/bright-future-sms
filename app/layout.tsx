import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "Bright Future International School · SchoolOS",
    template: "%s · Bright Future School",
  },
  description:
    "A modern school management platform for academics, admissions, attendance, finance and family communication.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
