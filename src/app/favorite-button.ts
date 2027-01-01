import { Component, computed, inject, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star, starOutline } from 'ionicons/icons';
import { MyProducts } from './my-products';

/** Star that adds a product to favorites, or removes it: <button [appFavorite]="product.id"></button> */
@Component({
  selector: 'button[appFavorite]',
  imports: [IonIcon],
  template: `<ion-icon aria-hidden="true" [name]="on() ? 'star' : 'star-outline'" />`,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      margin: 0;
      padding: 0;
      background: none;
      color: #e0a800;
      font-size: 24px;
      cursor: pointer;
    }
  `,
  host: {
    type: 'button',
    class: 'favorite',
    '[attr.aria-label]': "on() ? 'Remove from favorites' : 'Add to favorites'",
    '(click)': 'mine.toggleFavorite(appFavorite())',
  },
})
export class FavoriteButton {
  protected readonly mine = inject(MyProducts);
  readonly appFavorite = input.required<string>();
  protected readonly on = computed(() => this.mine.isFavorite(this.appFavorite()));

  constructor() {
    addIcons({ star, starOutline });
  }
}
