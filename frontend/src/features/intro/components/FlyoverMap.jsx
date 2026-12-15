import PropTypes from 'prop-types';
import { memo } from 'react';

import { MAP_HEIGHT, MAP_WIDTH, NEIGHBORHOOD_SHAPES } from '../bostonMap.js';

// The flat map under the flyover: neighborhood outlines plus one dot per kitchen. Memoised so
// the animation never re-renders its thousands of points.
function FlyoverMap({ dots, activeHood }) {
  return (
    <svg
      className="flyover__map"
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      width={MAP_WIDTH}
      height={MAP_HEIGHT}
      aria-hidden="true"
    >
      {NEIGHBORHOOD_SHAPES.map((shape) => (
        <path
          key={shape.name}
          d={shape.d}
          className={`flyover__land ${shape.hoods.includes(activeHood) ? 'flyover__land--on' : ''}`}
        />
      ))}
      {dots && (
        <>
          <path d={dots.minor} className="flyover__dots flyover__dots--minor" />
          <path d={dots.clean} className="flyover__dots flyover__dots--clean" />
          <path d={dots.serious} className="flyover__dots flyover__dots--serious" />
        </>
      )}
    </svg>
  );
}

FlyoverMap.propTypes = {
  // SVG path data for each inspection band ("M x y h0" per kitchen); null while loading.
  dots: PropTypes.shape({
    clean: PropTypes.string,
    minor: PropTypes.string,
    serious: PropTypes.string,
  }),
  // The neighborhood being visited; its outline lights up.
  activeHood: PropTypes.string,
};

export default memo(FlyoverMap);
