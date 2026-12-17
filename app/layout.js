import Navbar from './components/Navbar';
import { getSiteUrl } from './lib/siteConfig';
import './globals.css';

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Cvstodia Archives — Blasphemous Save Analyzer & 150% Atlas',
    template: '%s | Cvstodia Archives',
  },
  description:
    'Client-side Blasphemous save file analyzer, 100% / 150% True Torment tracker, stage progression hints, 993-tile world atlas, and collectible guides.',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Cvstodia Archives — Blasphemous Save Analyzer & 150% Atlas',
    description:
      'Analyze Blasphemous .save files locally, track NPC quests, 38 Cherubs, bosses, collectibles, and explore every map tile.',
    url: siteUrl,
    siteName: 'Cvstodia Archives',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cvstodia Archives — Blasphemous Save Analyzer & 150% Atlas',
    description:
      'Upload your Blasphemous .save file or track manually for 100% / 150% True Torment completion.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
