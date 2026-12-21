// robots.txt: vyhledávače i AI vyhledávače (např. OAI-SearchBot) mohou procházet celý web.
// Testovací verze (NOINDEX=true) procházení nezakazuje: roboti musí stránku načíst, aby viděli
// <meta name="robots" content="noindex">. Zákaz v robots.txt by noindex naopak skryl.
// Pozn.: robots.txt platí jen v kořeni hostu (na GitHub Pages v podsložce /Rascon/ se nečte).
import type { APIRoute } from 'astro';
import { asset, absolute } from '../utils/paths';

export const GET: APIRoute = ({ site }) => {
  const noindex = process.env.NOINDEX === 'true';
  const body = noindex
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${absolute(asset('sitemap.xml'), site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
