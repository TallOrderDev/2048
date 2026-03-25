import { ColorTokens } from '../../types';

export function getTileColors(
  value: number,
  tiles: ColorTokens['tiles']
): { background: string; text: string } {
  return tiles[value] ?? tiles['super'];
}
