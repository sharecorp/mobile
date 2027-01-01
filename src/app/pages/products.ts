import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton, IonButtons, IonCheckbox, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonModal, IonRouterLink,
  IonSearchbar, IonSegment, IonSegmentButton, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle, swapVertical } from 'ionicons/icons';
import { Catalog, Category, Product } from '../catalog';
import { CategoryFilter } from '../category-filter';
import { CategoryTags } from '../category-tags';
import { FavoriteButton } from '../favorite-button';
import { MyProducts } from '../my-products';
import { Search } from '../search';

type View = 'all' | 'new' | 'favorites' | 'viewed';

@Component({
  selector: 'app-products',
  imports: [
    CategoryTags, DatePipe, FavoriteButton, IonButton, IonButtons, IonCheckbox, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList,
    IonModal, IonRouterLink, IonSearchbar, IonSegment, IonSegmentButton, IonTitle, IonToolbar, RouterLink,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title class="branded" [class.filtered]="filter.selected().length">
          <img src="assets/imgs/sharecorp.png" alt="" /> <span>ShareCorp Products</span>
        </ion-title>
        @if (filter.selected().length) {
          <div class="chips">
            @for (category of filter.selected(); track category.id) {
              <button type="button" [attr.aria-label]="'Remove ' + category.name + ' filter'" (click)="toggle(category)">
                {{ category.name }}
                <ion-icon name="close-circle" aria-hidden="true" />
              </button>
            }
          </div>
        }
        <ion-buttons slot="end">
          <ion-button class="choose" (click)="choosing.set(true)">Categories</ion-button>
          @if (sortable()) {
            <ion-button class="sort" [attr.aria-label]="descending() ? 'Sorted Z to A' : 'Sorted A to Z'" (click)="flipSort()">
              <ion-icon slot="start" name="swap-vertical" />
              {{ descending() ? 'Z–A' : 'A–Z' }}
            </ion-button>
          }
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Search by name, code or description"
          [debounce]="150"
          [value]="query()"
          (ionInput)="query.set($event.detail.value ?? '')"
        />
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [value]="view()" (ionChange)="setView($event.detail.value)">
          <ion-segment-button value="all"><ion-label>All</ion-label></ion-segment-button>
          <ion-segment-button value="new"><ion-label>New Products</ion-label></ion-segment-button>
          <ion-segment-button value="favorites"><ion-label>Favorites</ion-label></ion-segment-button>
          <ion-segment-button value="viewed"><ion-label>Viewed</ion-label></ion-segment-button>
        </ion-segment>
      </ion-toolbar>
      <div class="gold-bar"></div>
    </ion-header>
    <ion-content>
      @if (filter.selected().length) {
        <p class="count">{{ results().length }} found</p>
      }
      <ion-list>
        @for (result of results(); track result.product.id) {
          <!-- The star sits beside the ion-item because the whole ion-item is a link. -->
          <div class="row">
            <button [appFavorite]="result.product.id"></button>
            <ion-item [detail]="true" [routerLink]="['/tabs/products/product', result.product.id]">
              <img slot="start" [src]="catalog.thumbUrl(result.product)" alt="" loading="lazy" />
              <ion-label class="ion-text-wrap">
                {{ result.product.title }}
                <app-category-tags [product]="result.product" />
                @if (result.note) {
                  <p>{{ result.note }}</p>
                } @else if (view() === 'new') {
                  <p>Added {{ result.product.added | date: 'MMMM y' }}</p>
                }
              </ion-label>
            </ion-item>
          </div>
        } @empty {
          <ion-item lines="none"><ion-label class="ion-text-wrap">{{ emptyText() }}</ion-label></ion-item>
        }
      </ion-list>
    </ion-content>

    <ion-modal [isOpen]="choosing()" (didDismiss)="choosing.set(false)">
      <ng-template>
        <ion-header>
          <ion-toolbar>
            <ion-buttons slot="start">
              <ion-button class="clear" [disabled]="!filter.selected().length" (click)="filter.clear()">Clear</ion-button>
            </ion-buttons>
            <ion-title>Categories</ion-title>
            <ion-buttons slot="end"><ion-button class="done" [strong]="true" (click)="choosing.set(false)">Done</ion-button></ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content>
          <ion-list>
            @for (category of choices; track category.id) {
              <ion-item>
                <ion-checkbox justify="space-between" [checked]="filter.has(category)" (ionChange)="toggle(category)">
                  {{ category.name }} ({{ category.products.length }})
                </ion-checkbox>
              </ion-item>
            }
          </ion-list>
        </ion-content>
      </ng-template>
    </ion-modal>
  `,
  styles: `
    /* On phones, center the title in the space beside the buttons */
    @media (max-width: 600px) {
      ion-title.branded { padding-right: 144px; }
      .sort ion-icon { display: none; }
    }
    @media (max-width: 380px) { ion-title.branded { font-size: 15px; img { height: 30px; } } }
    @media (max-width: 350px) { ion-title.branded { font-size: 13px; img { height: 24px; } } }
    .choose, .sort { font-size: 15px; letter-spacing: 0; text-transform: none; }
    /* With a filter on, the title moves left and the chosen categories sit beside the filter button */
    ion-title.branded.filtered { padding: 0 0 0 12px; text-align: start; }
    .chips { position: relative; z-index: 1; /* above the title, which spans the bar */ display: flex; gap: 6px; margin-left: 240px; overflow-x: auto; scrollbar-width: none; }
    @media (max-width: 600px) {
      .filtered span { display: none; }
      .chips { margin-left: 62px; }
    }
    .chips button {
      display: flex;
      flex: none;
      align-items: center;
      gap: 4px;
      min-height: 32px;
      padding: 0 6px 0 10px;
      border-radius: 16px;
      background: #002661;
      color: white;
      font-size: 13px;
      cursor: pointer;
      ion-icon { font-size: 18px; }
    }
    .chips button:first-child { margin-left: auto; } /* right-aligned, and still scrolls when full */
    .count { margin: 12px 16px 0; color: #666; font-size: 14px; }
    .row { display: flex; align-items: center; padding-left: calc(6px + var(--ion-safe-area-left, 0px)); }
    .row ion-item { flex: 1; min-width: 0; --padding-start: 4px; --ion-safe-area-left: 0px; }
    .row img { width: 64px; height: 64px; margin: 6px 12px 6px 0; object-fit: contain; }
  `,
})
export class ProductsPage {
  protected readonly catalog = inject(Catalog);
  private readonly mine = inject(MyProducts);
  private readonly search = inject(Search);
  protected readonly filter = inject(CategoryFilter);

  /** The category picker is open */
  protected readonly choosing = signal(false);
  protected readonly choices = this.catalog.categories.filter((c) => c.products.length);

  protected readonly query = signal('');
  protected readonly view = signal<View>('all');
  protected readonly descending = signal(false);
  /** Search results are ordered by best match, new products by when they were added, and viewed ones by when they were opened. */
  protected readonly sortable = computed(() => (this.view() === 'all' || this.view() === 'favorites') && !this.query().trim());
  private readonly content = viewChild.required(IonContent);

  private readonly products = computed(() => {
    const only = this.filter.products();
    return only ? this.inView().filter((p) => only.has(p.id)) : this.inView();
  });
  private readonly inView = computed(() => {
    if (this.view() === 'new') return this.catalog.newest();
    if (this.view() === 'viewed') {
      // ids can outlive a product that a content update removed
      return this.mine.recent().map((id) => this.catalog.product(id)).filter((p): p is Product => !!p);
    }
    const all = this.catalog.products; // already A to Z
    const shown = this.view() === 'favorites' ? all.filter((p) => this.mine.isFavorite(p.id)) : all;
    return this.descending() && this.sortable() ? [...shown].reverse() : shown;
  });
  protected readonly results = computed(() => this.search.find(this.query(), this.products()));

  protected readonly emptyText = computed(() => {
    const within = this.filter.selected().length ? ` in ${this.filter.selected().map((c) => c.name).join(' or ')}` : '';
    if (this.query().trim()) return `No products match "${this.query().trim()}"${within}`;
    if (within) return `No ${{ all: 'products', new: 'new products', favorites: 'favorites', viewed: 'viewed products' }[this.view()]}${within}.`;
    if (this.view() === 'new') return 'No new products in the last 12 months.';
    return this.view() === 'favorites'
      ? 'No favorites yet. Tap the star next to a product to add it here.'
      : 'Products you open will show up here.';
  });

  constructor() {
    addIcons({ closeCircle, swapVertical });
    // Show all of the chosen categories when a tag is tapped, whatever was on screen before
    effect(() => {
      if (!this.filter.tagTaps()) return;
      untracked(() => {
        this.query.set('');
        this.view.set('all');
        void this.content().scrollToTop();
      });
    });
  }

  protected toggle(category: Category): void {
    this.filter.toggle(category);
    void this.content().scrollToTop();
  }

  protected flipSort(): void {
    this.descending.update((d) => !d);
    void this.content().scrollToTop();
  }

  protected setView(value: unknown): void {
    this.view.set(value as View);
  }
}
