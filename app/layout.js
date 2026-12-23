import './globals.css';

export const metadata = {
  title: 'Christmas Word Scramble | Julegave',
  description: 'Seven scrambled letters. One Christmas surprise. Can you find the word?',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
