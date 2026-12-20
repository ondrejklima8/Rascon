import type cs from './cs/index.ts';

/** Struktura překladů. Odvozuje se z češtiny, ostatní jazyky ji musí dodržet. */
export type Dictionary = typeof cs;
/** Odstavec služby: obyčejný text, nebo věta se zvýrazněním a podtrženou poslední dvojicí slov. */
export type Answer = string | { text: string; emphasis: string };
