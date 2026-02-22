'use client';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });

      console.log('Service Worker registered:', registration.scope);

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              if (confirm('New version available! Reload to update?')) {
                window.location.reload();
              }
            }
          });
        }
      });

      if (registration.waiting && navigator.serviceWorker.controller) {
        if (confirm('New version available! Reload to update?')) {
          window.location.reload();
        }
      }

      registration.pushManager.subscribe({
        userVisibleOnly: true,
      }).then((subscription) => {
        console.log('Push subscription:', subscription);
      }).catch((error) => {
        console.error('Push subscription failed:', error);
      });
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  });
}

export {};
