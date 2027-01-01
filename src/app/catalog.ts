import { Injectable } from '@angular/core';

/** `file` is the name in the bundled library, `web` its path on sharecorp.com. */
export interface Doc {
  file: string;
  web: string;
}

export interface Product {
  id: string;
  title: string;
  /** Date it was added to the website, as YYYY-MM-DD */
  added: string;
  body: string;
  image: string | null;
  safety: Doc[];
  labels: Doc[];
  specs: Doc[];
  codes: string[];
}

export interface Category {
  id: string;
  name: string;
  image: string | null;
  products: string[];
}

export interface ProductLine {
  id: string;
  title: string;
  image: string | null;
  pdf: string | null;
}

const DATA = 'assets/data/';
const LIBRARY = DATA + 'imgs/';
const THUMBS = DATA + 'thumbs/';
const NO_IMAGE = 'assets/imgs/no-image.png';

/** The product catalog. Everything is bundled in the app, nothing needs a network. */
@Injectable({ providedIn: 'root' })
export class Catalog {
  /** Date of the newest change in the bundled content, as YYYY-MM-DD */
  updated = '';
  products: Product[] = [];
  categories: Category[] = [];
  lines: ProductLine[] = [];

  private byId = new Map<string, Product>();
  private productCategories = new Map<string, Category[]>();

  async load(): Promise<void> {
    const response = await fetch(DATA + 'catalog.json');
    const data = await response.json();
    this.updated = data.updated;
    this.products = data.products;
    this.categories = data.categories;
    this.lines = data.lines;
    this.byId = new Map(this.products.map((p) => [p.id, p]));
    this.productCategories = new Map(
      this.products.map((p) => [p.id, this.categories.filter((c) => c.products.includes(p.id))]),
    );
  }

  product(id: string): Product | undefined {
    return this.byId.get(id);
  }

  /** Products added in the 12 months before the last content update, newest first. */
  newest(): Product[] {
    // Counted from the content, not from today, so the list does not empty out between updates
    const since = `${+this.updated.slice(0, 4) - 1}${this.updated.slice(4)}`;
    return this.products.filter((p) => p.added > since).sort((a, b) => b.added.localeCompare(a.added));
  }

  categoriesOf(product: Product): Category[] {
    return this.productCategories.get(product.id) ?? [];
  }

  productsIn(category: Category): Product[] {
    return category.products.map((id) => this.byId.get(id)!);
  }

  // All access to the library goes through these two, so that moving it out of
  // the app bundle later only means changing them.
  imageUrl(file: string | null): string {
    return file ? LIBRARY + encodeURIComponent(file) : NO_IMAGE;
  }

  /** Small version of a product photo, made by `npm run data` */
  thumbUrl(product: Product): string {
    return product.image ? THUMBS + encodeURIComponent(product.image) : NO_IMAGE;
  }

  pdfViewerUrl(file: string): string {
    // the viewer wants the file's address relative to itself
    return `assets/pdfjs/web/viewer.html?file=${encodeURIComponent('../../data/imgs/' + encodeURIComponent(file))}`;
  }

  webUrl(path: string): string {
    return 'http://sharecorp.com/sites/default/files/' + path.split('/').map(encodeURIComponent).join('/');
  }
}
