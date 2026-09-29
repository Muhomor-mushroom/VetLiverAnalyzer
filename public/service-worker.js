const CACHE_NAME = 'vet-liver-app-v2';
const APP_SHELL_CACHE = 'app-shell-v1';
const DATA_CACHE = 'data-cache-v1';

const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  // Основные ресурсы
  '/assets/main.css',
  '/assets/logo.svg',
  // Иконки
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Установка Service Worker
self.addEventListener('install', event => {
  console.log('[Service Worker] Установка');
  
  event.waitUntil(
    Promise.all([
      caches.open(APP_SHELL_CACHE)
        .then(cache => {
          console.log('[Service Worker] Кэширование App Shell');
          return cache.addAll(urlsToCache);
        }),
      self.skipWaiting()
    ])
  );
});

// Активация
self.addEventListener('activate', event => {
  console.log('[Service Worker] Активация');
  
  event.waitUntil(
    Promise.all([
      // Очистка старых кэшей
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME && 
                cacheName !== APP_SHELL_CACHE && 
                cacheName !== DATA_CACHE) {
              console.log('[Service Worker] Удаление старого кэша:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Активация без ожидания перезагрузки
      self.clients.claim()
    ])
  );
});

// Перехват запросов
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Пропускаем не-GET запросы
  if (request.method !== 'GET') return;
  
  // Для API запросов - стратегия "сеть, потом кэш"
  if (url.pathname.includes('/api/')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Клонируем ответ для кэширования
          const responseClone = response.clone();
          caches.open(DATA_CACHE)
            .then(cache => cache.put(request, responseClone));
          return response;
        })
        .catch(() => {
          return caches.match(request);
        })
    );
    return;
  }
  
  // Для статических ресурсов - стратегия "кэш, потом сеть"
  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // Обновляем кэш в фоновом режиме
          event.waitUntil(
            fetch(request)
              .then(response => {
                const responseClone = response.clone();
                caches.open(APP_SHELL_CACHE)
                  .then(cache => cache.put(request, responseClone));
              })
          );
          return cachedResponse;
        }
        
        // Если нет в кэше, загружаем из сети
        return fetch(request)
          .then(response => {
            // Не кэшируем ошибки
            if (!response || response.status !== 200) {
              return response;
            }
            
            // Клонируем для кэширования
            const responseClone = response.clone();
            caches.open(APP_SHELL_CACHE)
              .then(cache => cache.put(request, responseClone));
            
            return response;
          })
          .catch(error => {
            console.error('[Service Worker] Ошибка загрузки:', error);
            // Можно вернуть кастомную страницу для офлайн-режима
            if (request.headers.get('accept').includes('text/html')) {
              return caches.match('/offline.html');
            }
          });
      })
  );
});

// Фоновые задачи
self.addEventListener('periodicsync', event => {
  if (event.tag === 'update-content') {
    console.log('[Service Worker] Фоновое обновление контента');
    event.waitUntil(updateContent());
  }
});

// Push-уведомления
self.addEventListener('push', event => {
  console.log('[Service Worker] Push-уведомление получено');
  
  const options = {
    body: event.data ? event.data.text() : 'Новые данные доступны',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 'vet-update'
    },
    actions: [
      {
        action: 'open',
        title: 'Открыть приложение'
      },
      {
        action: 'close',
        title: 'Закрыть'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('VetLiver Analyzer', options)
  );
});

self.addEventListener('notificationclick', event => {
  console.log('[Service Worker] Клик по уведомлению');
  
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Помощник для обновления контента
async function updateContent() {
  const cache = await caches.open(DATA_CACHE);
  // Здесь можно реализовать логику обновления данных
}