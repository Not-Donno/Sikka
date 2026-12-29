import "./globals.css";
export const metadata = {
  title: "Sikka",
  description: "A clearer view of your money.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
