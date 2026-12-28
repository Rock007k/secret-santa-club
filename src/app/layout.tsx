import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "The Secret Santa Club — Make a Wish. Spread Some Magic.",
    template: "%s | The Secret Santa Club",
  },
  description:
    "Create a magical Christmas Secret Santa celebration, craft gift wishlists, explore the interactive Wish Cloud, and run fair automatic Secret Santa draws.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0B3027] text-[#F8F3E8] antialiased selection:bg-[#D8B66A] selection:text-[#0B3027]">
        {children}
      </body>
    </html>
  );
}
