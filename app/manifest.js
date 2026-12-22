export default function manifest() {
  return {
    name: 'AC Kantor',
    short_name: 'AC Kantor',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d1528',
    theme_color: '#0d1528',
    icons: [{ src: '/ikon.png', sizes: '512x512', type: 'image/png' }],
  };
}
