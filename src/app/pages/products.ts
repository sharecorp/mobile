import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonHeader, IonItem, IonLabel, IonList, IonRouterLink, IonSearchbar, IonSegment, IonSegmentButton,
  IonTitle, IonToolbar,
} from '@ionic/angular';
import { Catalog, Product } from '../catalog';
import { MyProducts } from '../my-products';
import { Search } from '../search';

type View = 'all' | 'favorites' | 'recent';

@Component({
  selector: 'app-products',
  imports: [
    IonContent, IonHeader, IonItem, IonLabel, IonList, IonRouterLink, IonSearchbar, IonSegment, IonSegmentButton,
    IonTitle, IonToolbar, RouterLink,
  ],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Products</ion-title></ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Name, code or description"
          [debounce]="150"
          (ionInput)="query.set($event.detail.value ?? '')"
        />
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [value]="view()" (ionChange)="setView($event.detail.value)">
          <ion-segment-button value="all"><ion-label>All</ion-label></ion-segment-button>
          <ion-segment-button value="favorites"><ion-label>Favorites</ion-label></ion-segment-button>
          <ion-segment-button value="recent"><ion-label>Recent</ion-label></ion-segment-button>
        </ion-segment>
      </ion-toolbar>
      <div class="gold-bar"></div>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (result of results(); track result.product.id) {
          <ion-item [detail]="true" [routerLink]="['/tabs/products/product', result.product.id]">
            <ion-label class="ion-text-wrap">
              {{ result.product.title }}
              @if (result.note) {
                <p>{{ result.note }}</p>
              }
            </ion-label>
          </ion-item>
        } @empty {
          <ion-item lines="none"><ion-label class="ion-text-wrap">{{ emptyText() }}</ion-label></ion-item>
        }
      </ion-list>
    </ion-content>
  `,
})
export class ProductsPage {
  private readonly catalog = inject(Catalog);
  private readonly mine = inject(MyProducts);
  private readonly search = inject(Search);

  protected readonly query = signal('');
  protected readonly view = signal<View>('all');

  private readonly products = computed(() => {
    const view = this.view();
    if (view === 'all') return this.catalog.products;
    // ids can outlive a product that a content update removed
    const find = (ids: string[]) => ids.map((id) => this.catalog.product(id)).filter((p): p is Product => !!p);
    return view === 'recent'
      ? find(this.mine.recent())
      : find(this.mine.favorites()).sort((a, b) => a.title.localeCompare(b.title));
  });
  protected readonly results = computed(() => this.search.find(this.query(), this.products()));

  protected readonly emptyText = computed(() => {
    if (this.query().trim()) return `No products match "${this.query().trim()}"`;
    return this.view() === 'favorites'
      ? 'No favorites yet. Tap the star on a product to add it here.'
      : 'Products you open will show up here.';
  });

  protected setView(value: unknown): void {
    this.view.set(value as View);
  }
}
