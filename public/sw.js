/// <reference lib="webworker" />

const CACHE_NAME = 'daily-expenses-v1';
const STATIC_CACHE = 'daily-expenses-static-v1';
const API_CACHE = 'daily-expenses-api-v1';
const IMAGE_CACHE = 'daily-expenses-images-v1';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

const self = globalThis;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            return (
              name !== STATIC_CACHE &&
              name !== API_CACHE &&
              name !== IMAGE_CACHE
            );
          })
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') {
    return;
  }

  if (url.origin !== location.origin) {
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  if (url.pathname.match(/\.(png|jpg|jpeg|gif|svg|webp|ico)$/)) {
    event.respondWith(handleImageRequest(request));
    return;
  }

  event.respondWith(handleStaticRequest(request));
});

async function handleStaticRequest(request) {
  const cachedResponse = await caches.match(request);

  if (cachedResponse) {
    fetch(request).then((response) => {
      if (response.ok) {
        caches.open(STATIC_CACHE).then((cache) => {
          cache.put(request, response.clone());
        });
      }
    });
    return cachedResponse;
  }

  try {
    const response = await fetch(request);

    if (response.ok) {
      const responseClone = response.clone();
      caches.open(STATIC_CACHE).then((cache) => {
        cache.put(request, responseClone);
      });
    }

    return response;
  } catch (error) {
    return caches.match('/');
  }
}

async function handleApiRequest(request) {
  try {
    const response = await fetch(request);

    if (response.ok) {
      const responseClone = response.clone();
      caches.open(API_CACHE).then((cache) => {
        cache.put(request, responseClone);
      });
    }

    return response;
  } catch (error) {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    if (request.url.includes('/api/receipts')) {
      return new Response(
        JSON.stringify({ error: 'offline', message: 'Request queued for sync' }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'offline' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

async function handleImageRequest(request) {
  const cachedResponse = await caches.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const response = await fetch(request);

    if (response.ok) {
      const responseClone = response.clone();
      caches.open(IMAGE_CACHE).then((cache) => {
        cache.put(request, responseClone);
      });
    }

    return response;
  } catch (error) {
    return new Response('', { status: 404 });
  }
}

self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();

  const options = {
    body: data.body || 'New notification',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: data.tag || 'default',
    data: data.data || {},
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Daily Expenses', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data;
  const url = data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(url);
      }
    })
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-receipts') {
    event.waitUntil(syncReceipts());
  }
});

async function syncReceipts() {
  const db = await openDatabase();
  const pendingReceipts = await getPendingReceipts(db);

  for (const receipt of pendingReceipts) {
    try {
      const response = await fetch('/api/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receipt),
      });

      if (response.ok) {
        await deleteReceipt(db, receipt.id);
      }
    } catch (error) {
      console.error('Failed to sync receipt:', error);
    }
  }
}

async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('daily-expenses', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('pendingReceipts')) {
        const store = db.createObjectStore('pendingReceipts', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('offlineQueue')) {
        db.createObjectStore('offlineQueue', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

async function getPendingReceipts(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingReceipts', 'readonly');
    const store = transaction.objectStore('pendingReceipts');
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function deleteReceipt(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingReceipts', 'readwrite');
    const store = transaction.objectStore('pendingReceipts');
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function addToOfflineQueue(db, requestData) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('offlineQueue', 'readwrite');
    const store = transaction.objectStore('offlineQueue');
    const request = store.add({
      ...requestData,
      createdAt: new Date().toISOString(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

export {};
