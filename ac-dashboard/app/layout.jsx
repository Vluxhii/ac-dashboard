import '@fontsource-variable/red-hat-display';
import './globals.css';

export const metadata = {
  title: 'AC Kantor',
  description: 'Pantau dan atur AC kantor',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: 'AC Kantor', statusBarStyle: 'black-translucent' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0d1528' };

export default function Layout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
