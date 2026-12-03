// Point a given share of the way along a route of {x, y} stops
export function pointAlong(route, share) {
  if (!route || route.length === 0) return null;
  if (route.length === 1 || share <= 0) return { x: route[0].x, y: route[0].y };
  const legs = [];
  let total = 0;
  for (let i = 0; i < route.length - 1; i++) {
    const length = Math.hypot(route[i + 1].x - route[i].x, route[i + 1].y - route[i].y);
    legs.push(length);
    total += length;
  }
  let left = Math.min(share, 1) * total;
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i] || i === legs.length - 1) {
      const t = legs[i] === 0 ? 1 : Math.min(left / legs[i], 1);
      return {
        x: route[i].x + (route[i + 1].x - route[i].x) * t,
        y: route[i].y + (route[i + 1].y - route[i].y) * t,
        leg: i
      };
    }
    left -= legs[i];
  }
  return { x: route[route.length - 1].x, y: route[route.length - 1].y };
}

// Route cut off a given share of the way along
export function routeUpTo(route, share) {
  if (!route || route.length < 2) return route || [];
  if (share >= 1) return route;
  const end = pointAlong(route, share);
  return [...route.slice(0, end.leg + 1), { x: end.x, y: end.y }];
}
