import type { APIRoute } from 'astro';
import { iconSvg } from '@/lib/mark';
import { pngResponse, svgToPng } from '@/lib/png';

export const GET: APIRoute = () => pngResponse(svgToPng(iconSvg(32, 0.06), 32));
