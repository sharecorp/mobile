import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader,
  IonIcon, IonInput, IonItem, IonLabel, IonList, IonRouterLink, IonRouterLinkWithHref, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { clipboard, image, warning } from 'ionicons/icons';
import { Catalog } from '../catalog';
import { productMailto } from '../email';
import { CategoryTags } from '../category-tags';
import { FavoriteButton } from '../favorite-button';
import { MyProducts } from '../my-products';

@Component({
  selector: 'app-product',
  imports: [
    CategoryTags, FavoriteButton, IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader,
    IonIcon, IonInput, IonItem, IonLabel, IonList, IonRouterLink, IonRouterLinkWithHref, IonTitle, IonToolbar, RouterLink,
  ],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class ProductPage {
  protected readonly catalog = inject(Catalog);
  private readonly mine = inject(MyProducts);
  /** The tab this page was opened in, e.g. /tabs/products */
  protected readonly tab = '/tabs/' + inject(ActivatedRoute).snapshot.pathFromRoot
    .flatMap((r) => r.url).map((s) => s.path)[1];

  readonly id = input.required<string>();
  protected readonly product = computed(() => this.catalog.product(this.id()));
  protected readonly documents = computed(() => {
    const p = this.product();
    if (!p) return [];
    return [
      { title: 'Safety Data Sheet', icon: 'warning', docs: p.safety },
      { title: 'Product Label', icon: 'image', docs: p.labels },
      { title: 'Product Specs', icon: 'clipboard', docs: p.specs },
    ].flatMap(({ docs, ...kind }) =>
      // only show file names when there is more than one to choose from
      docs.map((doc) => ({ ...kind, ...doc, note: docs.length > 1 ? doc.file.replace(/\.pdf$/i, '').replace(/_/g, ' ') : '' })),
    );
  });

  protected readonly name = signal('');
  protected readonly address = signal('');
  protected readonly mailto = computed(() => {
    const p = this.product();
    return p && this.address().trim() ? productMailto(this.catalog, p, this.name(), this.address()) : undefined;
  });

  constructor() {
    addIcons({ clipboard, image, warning });
    effect(() => {
      const p = this.product();
      if (p) untracked(() => this.mine.viewed(p.id));
    });
  }
}
