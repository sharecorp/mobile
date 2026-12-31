import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const FAVORITES = 'favorites';
const RECENT = 'recent';
const MAX_RECENT = 20;

/** Favorites and recently viewed products (ids, newest first), saved on this device. */
@Injectable({ providedIn: 'root' })
export class MyProducts {
  readonly favorites = signal<string[]>([]);
  readonly recent = signal<string[]>([]);

  async load(): Promise<void> {
    this.favorites.set(await read(FAVORITES));
    this.recent.set(await read(RECENT));
  }

  isFavorite(id: string): boolean {
    return this.favorites().includes(id);
  }

  toggleFavorite(id: string): void {
    this.favorites.update((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [id, ...ids]));
    void Preferences.set({ key: FAVORITES, value: JSON.stringify(this.favorites()) });
  }

  viewed(id: string): void {
    this.recent.update((ids) => [id, ...ids.filter((i) => i !== id)].slice(0, MAX_RECENT));
    void Preferences.set({ key: RECENT, value: JSON.stringify(this.recent()) });
  }
}

// Unreadable saved data must never stop the app from starting.
async function read(key: string): Promise<string[]> {
  try {
    const ids = JSON.parse((await Preferences.get({ key })).value ?? '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
