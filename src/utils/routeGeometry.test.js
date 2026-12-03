import { describe, it, expect } from 'vitest';
import { pointAlong, routeUpTo } from './routeGeometry';

const square = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 0, y: 0 }];

describe('routeGeometry', () => {
  it('finds points by distance travelled', () => {
    expect(pointAlong(square, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAlong(square, 0.125)).toMatchObject({ x: 50, y: 0 });
    expect(pointAlong(square, 0.5)).toMatchObject({ x: 100, y: 100 });
    expect(pointAlong(square, 0.625)).toMatchObject({ x: 50, y: 100 });
    expect(pointAlong(square, 1)).toMatchObject({ x: 0, y: 0 });
  });
  it('cuts a route part way', () => {
    expect(routeUpTo(square, 0.375)).toEqual([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }]);
    expect(routeUpTo(square, 1)).toBe(square);
  });
});
