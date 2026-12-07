import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { ScrollRestoration } from 'react-router';

import HomepageSameAsJsonLd from '@/components/HomepageSameAsJsonLd';
import BottomNav from '@/components/BottomNav';
import TopBar from '@/components/TopBar';
import Website from '@/layouts/Website';

interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <Website>
      <Helmet>
        <title>GoldBet Casino — Play & Win</title>
        <meta name="description" content="GoldBet Casino — Play top slots from PP, JILI, IGT and PG Soft. Deposit via Cash App or USDT. Min $20." />
      </Helmet>
      <HomepageSameAsJsonLd />
      <ScrollRestoration />
      <TopBar />
      {/* pt-12 = TopBar height, pb-16 = BottomNav height */}
      <div className="pt-12 pb-16">
        {children}
      </div>
      <BottomNav />
    </Website>
  );
}
