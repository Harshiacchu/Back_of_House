import { cityStatShape, formatShare } from '../insightShapes.js';
import './CityNumbers.css';

// The headline numbers for the whole city, as stat tiles.
export default function CityNumbers({ city }) {
  const tiles = [
    { label: 'Kitchens tracked', value: city.kitchens.toLocaleString() },
    { label: 'Inspections decoded', value: city.inspections.toLocaleString() },
    { label: 'Kitchens with only minor issues', value: formatShare(city.cleanShare) },
    { label: 'Kitchens with serious issues now', value: formatShare(city.seriousShare) },
  ];
  return (
    <dl className="city-numbers">
      {tiles.map((tile) => (
        <div key={tile.label} className="city-numbers__tile">
          <dt>{tile.label}</dt>
          <dd>{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}

CityNumbers.propTypes = {
  city: cityStatShape.isRequired,
};
