import { inject, Injectable } from '@angular/core';
import { Catalog, Product } from './catalog';
import { bodyToText } from './email';

export interface Result {
  product: Product;
  /** Why it matched, when the title and categories do not show it */
  note: string;
}

interface Entry {
  product: Product;
  title: string;
  categories: string[];
  body: string;
}

const normalize = (text: string) =>
  text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’®™]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const squash = (text: string) => text.replaceAll(' ', '');

/** Searches titles, product codes, categories and descriptions, best matches first. */
@Injectable({ providedIn: 'root' })
export class Search {
  private readonly catalog = inject(Catalog);
  private entries?: Entry[];

  find(query: string, products: Product[]): Result[] {
    const text = normalize(query);
    if (!text) return products.map((product) => ({ product, note: '' }));

    const words = text.split(' ');
    const allIn = (haystack: string) => words.every((w) => haystack.includes(w));
    const wanted = new Set(products);
    const ranked: { rank: number; result: Result }[] = [];
    const add = (rank: number, product: Product, note = '') => ranked.push({ rank, result: { product, note } });

    for (const entry of this.index()) {
      const { product, title, categories, body } = entry;
      if (!wanted.has(product)) continue;
      const code = product.codes.find((c) => matchesCode(c, squash(text)));
      if (code) add(0, product, `#${code}`);
      else if (title.startsWith(text)) add(1, product);
      else if (allIn(title) || squash(title).includes(squash(text))) add(2, product);
      else if (categories.some(allIn)) add(3, product);
      else if (allIn(body)) add(4, product, 'In description');
      else if (allIn([title, ...categories, body].join(' '))) add(5, product);
    }
    // sort() is stable, so each group stays alphabetical
    return ranked.sort((a, b) => a.rank - b.rank).map((r) => r.result);
  }

  private index(): Entry[] {
    return (this.entries ??= this.catalog.products.map((product) => ({
      product,
      title: normalize(product.title),
      categories: this.catalog.categoriesOf(product).map((c) => normalize(c.name)),
      body: normalize(bodyToText(product.body)),
    })));
  }
}

// "013" finds 0138, and so does the longer number on its safety sheet, "013801".
function matchesCode(code: string, text: string): boolean {
  const c = code.toLowerCase();
  return /\d{3}/.test(text) && (c.startsWith(text) || (/^\d{5,8}$/.test(text) && text.startsWith(c)));
}
