import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { initCronJobs } from '@/services/cronService';
import './globals.css';

// Initialize the cron jobs on server boot
initCronJobs();

export const metadata: Metadata = {
  title: 'E-Shop | Simulacro TS',
  description: 'Aplicación e-commerce para prueba de desempeño.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css?family=Roboto:300,400,500,700&display=swap"
        />
      </head>
      <body style={{ margin: 0, padding: 0, display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f4f6f8' }}>
        <Providers>
          <Navbar />
          <main style={{ flexGrow: 1, paddingBottom: '40px' }}>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
