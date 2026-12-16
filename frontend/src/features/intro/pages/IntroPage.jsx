import { Link } from 'react-router-dom';

import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import ClosingCta from '../components/ClosingCta.jsx';
import DecodeSection from '../components/DecodeSection.jsx';
import FeatureTiles from '../components/FeatureTiles.jsx';
import Flyover from '../components/Flyover.jsx';
import InsightSection from '../components/InsightSection.jsx';
import JourneyRoute from '../components/JourneyRoute.jsx';
import PhotoCredits from '../components/PhotoCredits.jsx';
import './IntroPage.css';

export default function IntroPage() {
  useDocumentTitle();

  return (
    <div className="intro">
      <Flyover>
        <div className="intro__hero-text">
          <p className="intro__eyebrow">Boston health inspections, decoded</p>
          <h1 id="intro-title" className="intro__title">
            See the kitchen before you see the menu.
          </h1>
          <p className="intro__lead">
            Every light on this map is a Boston kitchen, coloured by its latest inspection.
          </p>
          <div className="intro__ctas">
            <Link to="/restaurants" className="btn intro__cta">
              Look up a restaurant
            </Link>
            <a href="#decode-title" className="link-more intro__more">
              How it works
            </a>
          </div>
        </div>
      </Flyover>

      <JourneyRoute>
        <DecodeSection />
        <InsightSection />
        <FeatureTiles />
        <ClosingCta />
      </JourneyRoute>
      <PhotoCredits />
    </div>
  );
}

// Takes no props.
IntroPage.propTypes = {};
