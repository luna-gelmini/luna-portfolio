

import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';

import { AppComponent } from './src/app.component';
import { StoreComponent } from './src/store.component';

// /store is its own page; everything else is the portfolio desktop.
const isStore = typeof window !== 'undefined' && /^\/store\/?$/.test(window.location.pathname);

bootstrapApplication(isStore ? StoreComponent : AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
  ],
}).catch(err => console.error(err));