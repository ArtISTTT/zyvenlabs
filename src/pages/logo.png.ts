import type { APIRoute } from 'astro';
import { iconSvg } from '@/lib/mark';
import { pngResponse, svgToPng } from '@/lib/png';

// Referenced as the Organization logo in the JSON-LD.
export const GET: APIRoute = () => pngResponse(svgToPng(iconSvg(512), 512));
