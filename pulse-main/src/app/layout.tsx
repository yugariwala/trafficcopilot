import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TrafficCoPilot — AI Incident Command',
  description: 'Real-time AI traffic incident management dashboard for Ahmedabad Traffic Police',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
