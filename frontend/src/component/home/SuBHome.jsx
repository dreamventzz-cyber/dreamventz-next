// PATH: client/src/component/home/SuBHome.jsx
import React from 'react';
import Allcategory from '../Cards/wcategory';
import DreamventzHomepage from './HomeBanner';
import FAQsection from './FAQsection';
import HeroPlanner from './HeroPlanner';
import HowItWorks from './HowItWorks';
import ProofSection from './ProofSection';
import VendorPreviewStrip from './VendorPreviewStrip';
import FinalCTA from './FinalCTA';

const SubHome = () => (
  <div className="min-h-screen bg-white dark:bg-[#0f172a]">
    {/* Hero section & initial user workflow loops */}
    <HeroPlanner />
    <HowItWorks />

    {/* Production validation metrics and features */}
    <ProofSection />
    <VendorPreviewStrip />

    {/* Native category blocks with Hero header layers disabled */}
    <DreamventzHomepage hideHero={true} />

    <Allcategory />
    <FAQsection />

    {/* Bottom conversion layouts */}
    <FinalCTA />
  </div>
);

export default SubHome;