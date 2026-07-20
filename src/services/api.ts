import axios from 'axios';

// Base URL for Flaro API — update to your production URL when ready
const API_BASE_URL = 'https://api.flaro.app/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor (attach auth token when available) ───────────────────
client.interceptors.request.use(
  (config) => {
    // TODO: attach device ID or user token when auth is implemented
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor (handle common errors) ──────────────────────────────
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.warn(`API error ${error.response.status}:`, error.response.data);
    } else if (error.request) {
      console.warn('API: No response received');
    }
    return Promise.reject(error);
  },
);

// ── Endpoints ────────────────────────────────────────────────────────────────

export async function scanNotes(imageBase64: string) {
  // TODO: implement after backend is ready
  return client.post('/scan', { image: imageBase64 });
}

export async function getDecks() {
  // TODO: implement after backend is ready
  return client.get('/decks');
}

export async function createDeck(data: {
  name: string;
  subject: string;
  cards: Array<{ question: string; answer: string }>;
}) {
  return client.post('/decks', data);
}

export default client;
