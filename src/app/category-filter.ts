import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Catalog, Category } from './catalog';

/** The categories the products list is narrowed to. A product in any of them is listed; none means no filter. */
@Injectable({ providedIn: 'root' })
export class CategoryFilter {
  private readonly router = inject(Router);
  private readonly catalog = inject(Catalog);
  private readonly ids = signal<ReadonlySet<string>>(new Set());

  readonly selected = computed(() => this.catalog.categories.filter((c) => this.ids().has(c.id)));
  /** Ids of the products to list, or null when there is no filter */
  readonly products = computed(() =>
    this.selected().length ? new Set(this.selected().flatMap((c) => c.products)) : null,
  );
  /** Goes up each time a tag is tapped to list its category */
  readonly tagTaps = signal(0);

  has(category: Category): boolean {
    return this.ids().has(category.id);
  }

  toggle(category: Category): void {
    this.ids.update((ids) => {
      const next = new Set(ids);
      if (!next.delete(category.id)) next.add(category.id);
      return next;
    });
  }

  clear(): void {
    this.ids.set(new Set());
  }

  /** A tag was tapped: add its category. In the list, tapping a chosen one removes it again. */
  tapTag(category: Category): void {
    if (this.has(category) && this.router.url.split('?')[0] === '/tabs/products') {
      this.toggle(category);
      return;
    }
    if (!this.has(category)) this.toggle(category);
    this.tagTaps.update((n) => n + 1);
    void this.router.navigateByUrl('/tabs/products');
  }
}
