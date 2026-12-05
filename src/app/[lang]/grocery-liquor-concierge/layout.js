// src/app/[lang]/grocery-liquor-concierge/layout.js

export const metadata = {
  title: 'Cabo Grocery & Liquor Delivery Concierge | Pre-Stock Your Villa & Resort',
  description:
    'Luxury grocery & liquor concierge in Los Cabos, Mexico. Pre-stock your Cabo villa, Airbnb, or resort from Costco, Walmart, and top-shelf liquor stores before you arrive.',
  keywords: [
    'Cabo grocery delivery',
    'Los Cabos liquor delivery',
    'pre-stock villa Cabo San Lucas',
    'Costco delivery Los Cabos',
    'Cabo concierge grocery shopping',
    'Ballard Tours Cabo concierge'
  ],
  openGraph: {
    title: 'Cabo Grocery & Liquor Delivery Concierge | Pre-Stock Your Villa',
    description:
      'Skip the store lines in Los Cabos. Shop Costco, Walmart, and top-shelf tequila & wine online — delivered & chilled before you arrive.',
    type: 'website'
  }
};

export default function GroceryConciergeLayout({ children }) {
  return <>{children}</>;
}
