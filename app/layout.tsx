import type { Metadata } from 'next';
import { AppStateProvider } from '../src/context/AppStateContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Frankenstein Spirit Communicator',
  description: 'Commune with the supernatural through this haunted chat interface',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppStateProvider>
          {children}
        </AppStateProvider>
      </body>
    </html>
  );
}
