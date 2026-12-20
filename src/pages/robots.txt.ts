// robots.txt: vyhledávače i AI vyhledávače mohou procházet celý web (kromě testovací verze s NOINDEX=true).
import type { APIRoute } from 'astro';
import { asset, absolute } from '../utils/paths';

export const GET: APIRoute = ({ site }) => {
  const noindex = process.env.NOINDEX === 'true';
  const body = noindex
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${absolute(asset('sitemap.xml'), site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
