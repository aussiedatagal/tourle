import { pointAlong, routeUpTo } from './routeGeometry';

export function render(
  ctx,
  canvas,
  puzzleData,
  route,
  visitedHouses,
  showingSolution,
  solutionRoute,
  solutionAnimationIndex,
  routeAnimationProgress,
  dragStartNode,
  dragTargetNode,
  theme,
  lap = null
) {
  if (!puzzleData || !ctx) return;
  if (!theme || !theme.icons) {
    console.warn('Renderer: Invalid theme object, missing icons');
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const rect = canvas.getBoundingClientRect();
  let displayWidth = rect.width;
  let displayHeight = rect.height;
  
  if (displayWidth <= 0 || displayHeight <= 0 || !isFinite(displayWidth) || !isFinite(displayHeight)) {
    const styleWidth = canvas.style ? parseFloat(canvas.style.width) : null;
    const styleHeight = canvas.style ? parseFloat(canvas.style.height) : null;
    displayWidth = (styleWidth && styleWidth > 0) ? styleWidth : canvas.width;
    displayHeight = (styleHeight && styleHeight > 0) ? styleHeight : canvas.height;
  }
  
  const displayScale = Math.min(displayWidth / canvas.width, displayHeight / canvas.height);
  const isMobile = window.innerWidth <= 768 || 'ontouchstart' in window;
  const minDisplayScale = 0.5;
  const safeDisplayScale = Math.max(displayScale, minDisplayScale);
  
  let scale = isMobile 
    ? (safeDisplayScale < 0.6 ? 3 : 2)
    : 1.5;

  scale = adjustScaleForOverlap(puzzleData, scale);

  drawGrid(ctx);
  drawHouses(ctx, puzzleData, visitedHouses, theme, scale);
  drawNorthPole(ctx, puzzleData, route, visitedHouses, theme, scale);

  // After finishing, the shortest route draws in gold under the player's route,
  // so matching legs show as a gold edge and different legs stand apart
  if (lap?.best && (lap.phase === 'best' || lap.phase === 'done')) {
    drawBestUnder(ctx, routeUpTo(lap.best, lap.phase === 'done' ? 1 : lap.progress), theme);
  }

  if (route.length >= 2) {
    drawRoute(ctx, route, routeAnimationProgress, theme);
  }

  if (dragStartNode && dragTargetNode) {
    drawDragPreview(ctx, dragStartNode, dragTargetNode, theme);
  }

  if (lap && lap.phase !== 'idle') {
    const share = lap.phase === 'flying' ? easeInOut(lap.progress) : 1;
    const at = pointAlong(route, share);
    if (at) drawVehicle(ctx, at.x, at.y, theme, scale);
  } else {
    drawRouteNodes(ctx, puzzleData, route, routeAnimationProgress, theme, scale);
  }

  if (showingSolution && solutionRoute && solutionRoute.length > 1) {
    drawSolutionRoute(ctx, solutionRoute, solutionAnimationIndex, theme);
  }

  if (showingSolution && solutionRoute) {
    drawSolutionRouteNodes(ctx, solutionRoute, solutionAnimationIndex, theme, scale);
  }
}

function adjustScaleForOverlap(puzzleData, baseScale) {
  if (!puzzleData) return baseScale;

  const maxBaseFontSize = 32;
  const maxEmojiSize = maxBaseFontSize * baseScale;
  const minRequiredDistance = maxEmojiSize * 1.2;
  const np = puzzleData.north_pole;
  let minDistance = Infinity;

  for (const house of puzzleData.houses) {
    const dist = Math.sqrt((np.x - house.x) ** 2 + (np.y - house.y) ** 2);
    minDistance = Math.min(minDistance, dist);
  }
  
  for (let i = 0; i < puzzleData.houses.length; i++) {
    for (let j = i + 1; j < puzzleData.houses.length; j++) {
      const h1 = puzzleData.houses[i];
      const h2 = puzzleData.houses[j];
      const dist = Math.sqrt((h1.x - h2.x) ** 2 + (h1.y - h2.y) ** 2);
      minDistance = Math.min(minDistance, dist);
    }
  }

  if (minDistance < minRequiredDistance && minDistance > 0) {
    const safeScale = minDistance / (maxBaseFontSize * 1.2);
    const isMobile = window.innerWidth <= 768 || 'ontouchstart' in window;
    const minScale = isMobile ? 0.8 : 1.0; // Allow mobile to scale down more if needed
    return Math.max(Math.min(baseScale, safeScale), minScale);
  }

  return baseScale;
}

function drawGrid(ctx) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;

  for (let i = 0; i <= 10; i++) {
    const pos = i * 100;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 1000);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(1000, pos);
    ctx.stroke();
  }
}

function drawRoute(ctx, route, animationProgress, theme) {
  if (route.length < 2) return;

  ctx.strokeStyle = theme.colors.route;
  ctx.lineWidth = 3;
  ctx.setLineDash([]);

  ctx.beginPath();
  
  for (let i = 0; i < route.length - 1; i++) {
    const point = route[i];
    if (i === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  }

  if (route.length > 1) {
    const lastSegmentStart = route[route.length - 2];
    const lastSegmentEnd = route[route.length - 1];
    
    if (animationProgress === 0) {
      ctx.lineTo(lastSegmentStart.x, lastSegmentStart.y);
    } else if (animationProgress > 0 && animationProgress < 1) {
      const animatedX = lastSegmentStart.x + (lastSegmentEnd.x - lastSegmentStart.x) * animationProgress;
      const animatedY = lastSegmentStart.y + (lastSegmentEnd.y - lastSegmentStart.y) * animationProgress;
      ctx.lineTo(animatedX, animatedY);
    } else {
      ctx.lineTo(lastSegmentEnd.x, lastSegmentEnd.y);
    }
  }
  
  ctx.stroke();
}

function drawDragPreview(ctx, fromNode, toNode, theme) {
  const routeColor = theme.colors.route;
  const rgbMatch = routeColor.match(/\d+/g);
  ctx.strokeStyle = rgbMatch
    ? `rgba(${rgbMatch[0]}, ${rgbMatch[1]}, ${rgbMatch[2]}, 0.5)`
    : 'rgba(74, 144, 226, 0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(fromNode.x, fromNode.y);
  ctx.lineTo(toNode.x, toNode.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawHouses(ctx, puzzleData, visitedHouses, theme, scale = 1) {
  if (!theme || !theme.icons) return;

  const baseFontSize = 28;
  const fontSize = baseFontSize * scale;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const house of puzzleData.houses) {
    const delivered = visitedHouses && visitedHouses.has(house.id);
    if (delivered && theme.effects?.litHouses) {
      drawLitHouse(ctx, house, fontSize, theme);
      continue;
    }
    ctx.font = `${fontSize}px Arial`;
    ctx.fillText(delivered ? (theme.icons.nodeVisited || '🎁') : (theme.icons.node || '🏠'), house.x, house.y);
  }
}

// A delivered house: warm window glow, a wisp of chimney smoke and a present
function drawLitHouse(ctx, house, fontSize, theme) {
  const glow = ctx.createRadialGradient(house.x, house.y, fontSize * 0.1, house.x, house.y, fontSize * 0.95);
  glow.addColorStop(0, 'rgba(255, 200, 80, 0.75)');
  glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(house.x, house.y, fontSize * 0.95, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(220, 225, 235, 0.45)';
  [[0.22, -0.62, 0.11], [0.3, -0.82, 0.14], [0.2, -1.04, 0.17]].forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(house.x + dx * fontSize, house.y + dy * fontSize, r * fontSize, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = `${fontSize}px Arial`;
  ctx.fillText(theme.icons.node || '🏠', house.x, house.y);
  ctx.font = `${fontSize * 0.55}px Arial`;
  ctx.fillText(theme.icons.nodeVisited || '🎁', house.x + fontSize * 0.42, house.y + fontSize * 0.32);
}

function drawNorthPole(ctx, puzzleData, route, visitedHouses, theme, scale = 1) {
  if (!theme || !theme.icons) return;
  
  const np = puzzleData.north_pole;
  const baseFontSize = 32;
  const fontSize = baseFontSize * scale;
  ctx.font = `${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme.icons.startNode || '🏭', np.x, np.y);
}

function drawRouteNodes(ctx, puzzleData, route, animationProgress, theme, scale = 1) {
  if (!theme || !theme.icons) return;
  
  let vehicleNode;
  let vehicleX, vehicleY;

  if (route.length === 0) {
    vehicleNode = puzzleData.north_pole;
    vehicleX = vehicleNode.x;
    vehicleY = vehicleNode.y;
  } else if (route.length === 1) {
    vehicleNode = route[0];
    vehicleX = vehicleNode.x;
    vehicleY = vehicleNode.y;
  } else {
    const lastSegmentStart = route[route.length - 2];
    const lastSegmentEnd = route[route.length - 1];
    
    if (animationProgress < 1) {
      vehicleX = lastSegmentStart.x + (lastSegmentEnd.x - lastSegmentStart.x) * animationProgress;
      vehicleY = lastSegmentStart.y + (lastSegmentEnd.y - lastSegmentStart.y) * animationProgress;
    } else {
      vehicleX = lastSegmentEnd.x;
      vehicleY = lastSegmentEnd.y;
    }
  }

  const baseFontSize = 24;
  const fontSize = baseFontSize * scale;
  const offset = 20 * scale;
  ctx.font = `${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme.icons.vehicle || '🦌🎅', vehicleX, vehicleY - offset);
}

function drawSolutionRoute(ctx, solutionRoute, solutionAnimationIndex, theme) {
  if (!solutionRoute || solutionRoute.length < 2) return;

  ctx.strokeStyle = theme.colors.solution;
  ctx.lineWidth = 4;
  ctx.setLineDash([]);

  ctx.beginPath();
  const endIndex = Math.min(solutionAnimationIndex + 1, solutionRoute.length);

  for (let i = 0; i < endIndex; i++) {
    const point = solutionRoute[i];
    if (i === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  }
  ctx.stroke();
}

function drawSolutionRouteNodes(ctx, solutionRoute, solutionAnimationIndex, theme, scale = 1) {
  if (!solutionRoute || !theme || !theme.icons) return;

  const endIndex = Math.min(solutionAnimationIndex + 1, solutionRoute.length);
  if (endIndex > 0) {
    const currentPoint = solutionRoute[endIndex - 1];
    const baseFontSize = 24;
    const fontSize = baseFontSize * scale;
    const offset = 20 * scale;
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(theme.icons.vehicle || '🦌🎅', currentPoint.x, currentPoint.y - offset);
  }
}


function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawVehicle(ctx, x, y, theme, scale = 1) {
  const fontSize = 24 * scale;
  ctx.font = `${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme.icons.vehicle || '🦌🎅', x, y - 20 * scale);
}

function drawBestUnder(ctx, bestRoute, theme) {
  if (!bestRoute || bestRoute.length < 2) return;
  ctx.save();
  ctx.strokeStyle = theme.colors.solution;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 11;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash([]);
  ctx.beginPath();
  bestRoute.forEach((point, i) => (i === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)));
  ctx.stroke();
  ctx.restore();
}
