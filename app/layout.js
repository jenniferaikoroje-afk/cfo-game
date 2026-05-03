export const metadata = {
  title: 'CFO of Your Life: Next Gen',
  description: 'The financial literacy game that grows with you. Free for ages 10-18.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
