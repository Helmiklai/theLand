import { useMemo } from 'react';
import useGameStore from '../store/gameStore';
import { canAttackRegion, calculateHexGridBounds } from '../utils/gameHelpers';
import RegionTile from './RegionTile';

/**
 * MapGrid Component
 * Displays the game map as a hexagonal grid of regions
 */
const MapGrid = ({ onRegionClick }) => {
  const { regions, players, currentTurn, selectedRegion } = useGameStore();
  
  const bounds = useMemo(() => calculateHexGridBounds(regions), [regions]);
  const hexSize = 60;

  if (regions.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
        <p className="text-gray-500">No regions to display. Start the game to see regions!</p>
      </div>
    );
  }

  // Convert hex coordinates to pixel positions
  const positionedRegions = useMemo(() => {
    const sqrt3 = Math.sqrt(3);
    return regions.map(region => {
      // Normalize coordinates
      const q = region.q - bounds.minQ;
      const r = region.r - bounds.minR;
      // Convert to pixel coordinates
      const x = hexSize * sqrt3 * (q + r / 2);
      const y = hexSize * (3 / 2) * r;
      return { 
        ...region, 
        pixelX: x, 
        pixelY: y 
      };
    });
  }, [regions, bounds, hexSize]);

  // Calculate SVG dimensions
  const padding = hexSize * 2;
  const sqrt3 = Math.sqrt(3);
  const qRange = bounds.maxQ - bounds.minQ + 1;
  const rRange = bounds.maxR - bounds.minR + 1;
  const svgWidth = Math.max(qRange * hexSize * sqrt3 + padding * 2, 1200);
  const svgHeight = Math.max(rRange * hexSize * 1.5 + padding * 2, 800);


  return (
    <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-8 rounded-lg shadow-inner overflow-auto">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Game Map</h2>
        <p className="text-sm text-gray-600">Conquer regions by winning quizzes! Gray regions are neutral (8 total).</p>
        <div className="text-xs text-gray-500 mt-1 space-y-1 bg-yellow-100 p-2 rounded">
          <p>
            Regions: {regions.length} | Players: {players.length}
          </p>
          <p>
            Bounds: Q[{bounds.minQ}, {bounds.maxQ}] R[{bounds.minR}, {bounds.maxR}]
          </p>
          <p>
            SVG: {svgWidth.toFixed(0)}x{svgHeight.toFixed(0)} | Padding: {padding}
          </p>
          {positionedRegions.length > 0 && (
            <p className="text-red-600 font-bold">
              First region: q={regions[0]?.q}, r={regions[0]?.r} → 
              pixelX={positionedRegions[0]?.pixelX?.toFixed(1)}, 
              pixelY={positionedRegions[0]?.pixelY?.toFixed(1)}
            </p>
          )}
        </div>
      </div>
      <div className="relative mx-auto bg-blue-50 rounded-lg border-4 border-blue-400" style={{ width: '100%', minHeight: '700px', maxWidth: '1400px', position: 'relative' }}>
        {/* Temporarily hide background to see hexagons better */}
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/8/83/Equirectangular_projection_SW.jpg"
          alt="World Map"
          className="absolute inset-0 w-full h-full object-cover opacity-5 rounded-lg"
          style={{ pointerEvents: 'none', zIndex: 1 }}
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
        {/* SVG with hexagons */}
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 10,
            backgroundColor: 'rgba(255,255,255,0.1)',
            minHeight: '700px'
          }}
        >
          {/* Render all hexagons */}
          {positionedRegions.map((region) => {
            const attackable = canAttackRegion(
              region,
              currentTurn,
              selectedRegion,
              regions
            );

            const x = region.pixelX + padding;
            const y = region.pixelY + padding;

            return (
              <RegionTile
                key={region.id}
                region={region}
                players={players}
                currentPlayerIndex={currentTurn}
                selectedRegion={selectedRegion}
                onClick={onRegionClick}
                canAttack={attackable}
                x={x}
                y={y}
                size={hexSize}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default MapGrid;
