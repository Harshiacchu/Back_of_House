import { Link } from 'react-router-dom';

import { getInsights } from '../../../api/restaurants.js';
import ErrorMessage from '../../../components/ErrorMessage.jsx';
import LoadingState from '../../../components/LoadingState.jsx';
import PageHeader from '../../../components/PageHeader.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useFetch } from '../../../hooks/useFetch.js';
import { formatDate } from '../../../utils/format.js';
import CityNumbers from '../components/CityNumbers.jsx';
import CityTrend from '../components/CityTrend.jsx';
import KeyFindings from '../components/KeyFindings.jsx';
import NeighborhoodRanking from '../components/NeighborhoodRanking.jsx';
import ProblemBreakdown from '../components/ProblemBreakdown.jsx';
import SeriousProblems from '../components/SeriousProblems.jsx';
import TrendSplit from '../components/TrendSplit.jsx';
import './InsightsPage.css';

// "Boston at a glance": what every inspection since 2023 says about the city's kitchens.
export default function InsightsPage() {
  useDocumentTitle('Boston at a Glance');
  const { data, error, reload } = useFetch(getInsights);

  if (error) return <ErrorMessage message={error.message} onRetry={reload} />;
  if (!data) return <LoadingState label="Crunching every inspection…" />;

  const { city, neighborhoods, quarters, pastYear } = data;

  return (
    <div className="insights">
      <PageHeader
        eyebrow="Insights"
        title="Boston at a glance"
        lead={`What ${city.inspections.toLocaleString()} restaurant inspections say about the city’s kitchens, through ${formatDate(data.asOf)}.`}
      />

      <CityNumbers city={city} />

      <KeyFindings city={city} neighborhoods={neighborhoods} categories={pastYear.categories} />

      <section className="insights__section" aria-labelledby="heading-title">
        <div className="insights__head">
          <h2 id="heading-title">Where kitchens are heading</h2>
          <p>Every kitchen’s trend, right now.</p>
        </div>
        <TrendSplit city={city} />
      </section>

      <section className="insights__section" aria-labelledby="hoods-title">
        <div className="insights__head">
          <h2 id="hoods-title">Neighborhoods, ranked</h2>
          <p>Pick a neighborhood to browse its kitchens.</p>
        </div>
        <NeighborhoodRanking neighborhoods={neighborhoods} cityAverage={city.avgScore} />
      </section>

      <section className="insights__section" aria-labelledby="trend-title">
        <div className="insights__head">
          <h2 id="trend-title">Inspections over time</h2>
          <p>Hover over the chart to read any quarter.</p>
        </div>
        <CityTrend quarters={quarters} />
      </section>

      <div className="insights__pair">
        <section className="insights__section" aria-labelledby="problems-title">
          <div className="insights__head">
            <h2 id="problems-title">What inspectors find</h2>
            <p>The past 12 months, by kind of problem.</p>
          </div>
          <ProblemBreakdown categories={pastYear.categories} inspections={pastYear.inspections} />
        </section>

        <section className="insights__section" aria-labelledby="serious-title">
          <div className="insights__head">
            <h2 id="serious-title">The serious ones</h2>
            <p>Serious violations written up most often in the past 12 months.</p>
          </div>
          <SeriousProblems problems={pastYear.seriousProblems} />
        </section>
      </div>

      <p className="insights__cta">
        <Link to="/restaurants" className="btn btn--primary">
          Look up a kitchen
        </Link>
      </p>
    </div>
  );
}

// Takes no props.
InsightsPage.propTypes = {};
