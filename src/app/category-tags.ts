import { Component, computed, inject, input } from '@angular/core';
import { Catalog, Category, Product } from './catalog';
import { CategoryFilter } from './category-filter';

/** The categories a product is in, as tags that follow on from the title. Tapping one filters the list by it. */
@Component({
  selector: 'app-category-tags',
  template: `
    @for (category of categories(); track category.id) {
      <button type="button" [class.on]="filter.has(category)" [attr.aria-pressed]="filter.has(category)" (click)="show($event, category)">{{ category.name }}</button>
    }
  `,
  styles: `
    button {
      position: relative;
      margin: 2px 6px 2px 0;
      padding: 2px 8px;
      border-radius: 10px;
      background: #e6ecf7;
      color: #002661;
      font-size: 12px;
      font-weight: 400;
      line-height: 16px;
      font-family: inherit;
      vertical-align: middle;
      white-space: nowrap;
      cursor: pointer;
    }
    .on { background: #002661; color: white; }
    /* easier to hit than it looks */
    button::after { content: ''; position: absolute; inset: -8px -3px; }
  `,
})
export class CategoryTags {
  private readonly catalog = inject(Catalog);
  protected readonly filter = inject(CategoryFilter);
  readonly product = input.required<Product>();
  protected readonly categories = computed(() => this.catalog.categoriesOf(this.product()));

  protected show(event: Event, category: Category): void {
    // In the list, the tag sits inside a link to the product
    event.preventDefault();
    event.stopPropagation();
    this.filter.tapTag(category);
  }
}
