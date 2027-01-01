import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonCol, IonContent, IonGrid, IonHeader, IonRouterLinkWithHref, IonRow, IonToolbar } from '@ionic/angular';
import { Catalog } from '../catalog';
import { FavoriteButton } from '../favorite-button';

@Component({
  selector: 'app-categories',
  imports: [DatePipe, FavoriteButton, IonCol, IonContent, IonGrid, IonHeader, IonRouterLinkWithHref, IonRow, IonToolbar, RouterLink],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class CategoriesPage {
  protected readonly catalog = inject(Catalog);
  protected readonly slide = signal(0);
  protected readonly open = signal<ReadonlySet<string>>(new Set());

  protected onSlide(event: Event): void {
    const el = event.target as HTMLElement;
    this.slide.set(Math.round(el.scrollLeft / el.clientWidth));
  }

  protected toggle(id: string): void {
    this.open.update((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }
}
