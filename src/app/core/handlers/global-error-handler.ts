import { ErrorHandler, inject, Injectable, Injector } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  // Lazy via Injector to avoid circular DI during app bootstrap
  private injector = inject(Injector);

  handleError(error: unknown): void {
    console.error('[GlobalErrorHandler]', error);

    // HTTP errors are handled at the component level — skip them here
    const isHttpError = typeof error === 'object' && error !== null && 'status' in error;
    if (isHttpError) return;

    try {
      this.injector.get(MatSnackBar).open(
        'An unexpected error occurred. Please refresh.',
        'Dismiss',
        { duration: 6000, panelClass: 'snack-error' },
      );
    } catch {
      // Snackbar not ready (e.g. error during bootstrap)
    }
  }
}
