import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search movies and TV shows on Flic Movies.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
