import { getPlayerFillColor, getPlayerStrokeColor } from '../utils/gameHelpers';

/**
 * RegionTile Component
 * Represents a single hexagonal region on the map grid
 */
const RegionTile = ({ region, players, currentPlayerIndex, selectedRegion, onClick, canAttack, x, y, size = 50 }) => {
  const isNeutral = region.ownerIndex === null;
  const owner = isNeutral ? null : players[region.ownerIndex];
  const isSelected = selectedRegion === region.id;
  const isOwnedByCurrentPlayer = !isNeutral && region.ownerIndex === currentPlayerIndex;
  
  // Neutral regions are gray, owned regions use player colors
  const fillColor = isNeutral ? '#6b7280' : getPlayerFillColor(region.ownerIndex);
  const strokeColor = isNeutral ? '#4b5563' : getPlayerStrokeColor(region.ownerIndex);

  // Hexagon points (flat-top hexagon, centered at origin)
  // For a flat-top hexagon with radius 'size' (distance from center to vertex):
  const sqrt3 = Math.sqrt(3);
  // Correct hexagon points for flat-top hexagon
  const hexPoints = [
    `${size},${0}`,                                    // Right
    `${size / 2},${size * sqrt3 / 2}`,                // Bottom-right
    `${-size / 2},${size * sqrt3 / 2}`,               // Bottom-left
    `${-size},${0}`,                                   // Left
    `${-size / 2},${-size * sqrt3 / 2}`,              // Top-left
    `${size / 2},${-size * sqrt3 / 2}`                // Top-right
  ].join(' ');

  // Determine styling based on state
  let strokeWidth = 2;
  let finalStrokeColor = strokeColor;
  
  if (isSelected) {
    strokeWidth = 4;
    finalStrokeColor = '#facc15'; // yellow-400
  }
  
  let cursorClass = 'cursor-pointer';
  let opacity = 1;
  
  if (canAttack) {
    cursorClass = 'cursor-pointer';
    opacity = 1;
  } else if (isOwnedByCurrentPlayer) {
    cursorClass = 'cursor-pointer';
    opacity = 1;
  } else {
    cursorClass = 'cursor-not-allowed';
    opacity = 0.75;
  }

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={`${cursorClass}`}
      onClick={() => onClick(region.id)}
      style={{ 
        opacity
      }}
    >
      <polygon
        points={hexPoints}
        fill={fillColor}
        stroke={finalStrokeColor}
        strokeWidth={strokeWidth}
        style={{
          filter: isSelected 
            ? 'drop-shadow(0 0 12px rgba(250, 204, 21, 1))' 
            : canAttack 
              ? 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.8))' 
              : 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
          transition: 'all 0.3s ease',
          transform: isSelected ? 'scale(1.05)' : 'scale(1)'
        }}
      />
      {isSelected && (
        <circle
          cx={0}
          cy={0}
          r={size * 0.35}
          fill="#facc15"
          opacity="0.6"
          style={{
            animation: 'pulse 2s infinite'
          }}
        />
      )}
      {canAttack && !isSelected && (
        <circle
          cx={0}
          cy={0}
          r={size * 0.3}
          fill="#ef4444"
          opacity="0.3"
          style={{
            animation: 'pulse 1.5s infinite'
          }}
        />
      )}
      {/* Show domain name instead of player name */}
      <text
        x={0}
        y={-size * 0.2}
        textAnchor="middle"
        fill="white"
        fontSize="11px"
        fontWeight="700"
        opacity="1"
        style={{ pointerEvents: 'none', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
      >
        {region.domain || 'Domain'}
      </text>
      {!isNeutral && (
        <text
          x={0}
          y={size * 0.2}
          textAnchor="middle"
          fill="white"
          fontSize="10px"
          fontWeight="600"
          opacity="1"
          style={{ pointerEvents: 'none', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
        >
          {owner?.name || 'Unknown'}
        </text>
      )}
      {isNeutral && (
        <text
          x={0}
          y={size * 0.2}
          textAnchor="middle"
          fill="white"
          fontSize="9px"
          fontWeight="700"
          opacity="1"
          style={{ pointerEvents: 'none', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
        >
          NEUTRAL
        </text>
      )}
    </g>
  );
};

export default RegionTile;
