import React, { useState, useRef } from "react";

function SparkLine({
  data = [],
  color = "#3b82f6",
  width = 200,
  height = 80,
  labels,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef(null);

  if (!data.length) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return { x, y, value };
  });

  const linePath = points.reduce((acc, p, i, a) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = a[i - 1];
    // The control points create the "bend" in the line
    const controlX = (prev.x + p.x) / 2;
    return `${acc} C ${controlX} ${prev.y}, ${controlX} ${p.y}, ${p.x} ${p.y}`;
  }, "");
  
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  // Handle Mouse Movement
  const handleMouseMove = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;

    // Find the closest point based on X coordinate
    const index = Math.round((mouseX / width) * (data.length - 1));
    const clampedIndex = Math.max(0, Math.min(data.length - 1, index));

    setHoveredIndex(clampedIndex);
    setTooltipPos({
      x: points[clampedIndex].x,
      y: points[clampedIndex].y,
    });
  };

  return (
    <div className="relative group" style={{ width, height }}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="overflow-visible cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <defs>
          <linearGradient
            id={`gradient-${color}`}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>

        <path d={areaPath} fill={`url(#gradient-${color})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hover Indicator Circle */}
        {hoveredIndex !== null && (
          <circle
            cx={tooltipPos.x}
            cy={tooltipPos.y}
            r="5"
            fill={color}
            stroke="white"
            strokeWidth="2"
          />
        )}
      </svg>

      {/* Tooltip Popup */}
      {/* Tooltip Popup */}
      {hoveredIndex !== null && (
        <div className="absolute ...">
          <div className="font-bold">{data[hoveredIndex]}</div>
          {labels && (
            <div className="text-[10px] text-gray-400">
              {labels[hoveredIndex]}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SparkLine;
