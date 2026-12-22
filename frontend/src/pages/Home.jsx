import React from 'react';
import '../features/landing-v2/landing-v2.css';
import HeroV2 from '../features/landing-v2/HeroV2';
import DepartmentRibbon from '../features/landing-v2/DepartmentRibbon';
import TemplateShelf from '../features/landing-v2/TemplateShelf';
import CampusBand from '../features/landing-v2/CampusBand';
import DetailsBento from '../features/landing-v2/DetailsBento';
import Workflow from '../features/landing-v2/Workflow';
import ProfileSync from '../features/landing-v2/ProfileSync';
import Faq from '../features/landing-v2/Faq';
import Colophon from '../features/landing-v2/Colophon';

const Home = () => {
  return (
    <div className="lv2 w-full bg-white">
      <HeroV2 />
      <DepartmentRibbon />
      <TemplateShelf />
      <CampusBand />
      <DetailsBento />
      <Workflow />
      <ProfileSync />
      <Faq />
      <Colophon />
    </div>
  );
};

export default Home;
