/**
 * System design questions reported by candidates for top companies, grouped into pattern families.
 * Sources are public candidate reports and prep-site aggregations (Glassdoor, Hello Interview,
 * Exponent, IGotAnOffer, DesignGurus, PracHub, LeetCode Discuss) — not official company data.
 * `link` points at the book chapter that covers the question or its pattern most directly.
 */

export type Company = 'Google' | 'Meta' | 'Amazon' | 'Netflix' | 'Microsoft' | 'Uber' | 'Stripe' | 'Airbnb' | 'OpenAI';
export type Level = 'mid' | 'senior' | 'staff';
export type CategoryKey = 'inventory' | 'geo' | 'media' | 'sync' | 'aggregation' | 'messaging' | 'infra' | 'ai';

export interface Category {
  key: CategoryKey;
  name: string;
  pattern: string;          // the core idea shared by every question in the family
  deepDive: string;         // chapter that teaches the pattern end to end
}

export interface Question {
  q: string;
  companies: Company[];
  category: CategoryKey;
  level: Level;
  common?: boolean;         // reported very often across sources
  link: string;
}

export const COMPANIES: Company[] = ['Google', 'Meta', 'Amazon', 'Netflix', 'Microsoft', 'Uber', 'Stripe', 'Airbnb', 'OpenAI'];

export const CATEGORIES: Category[] = [
  { key: 'inventory', name: 'Contended inventory and correctness', pattern: 'Many users compete for a limited resource; never sell it twice, never lose money.', deepDive: '/sdi/ticketmaster-requirements/' },
  { key: 'geo', name: 'Geospatial and real-time matching', pattern: 'Index moving things by location, query nearby ones fast, and match supply to demand.', deepDive: '/sdi/uber-requirements/' },
  { key: 'media', name: 'Media upload, processing and delivery', pattern: 'Get big files in reliably, process them asynchronously, and serve them from the edge.', deepDive: '/sdi/youtube-requirements/' },
  { key: 'sync', name: 'Sync, collaboration and storage', pattern: 'Keep many copies of the same data consistent across devices and concurrent editors.', deepDive: '/sdi/docs-dropbox-requirements/' },
  { key: 'aggregation', name: 'Stream aggregation and analytics', pattern: 'Count huge event streams accurately in time windows and serve the results fast.', deepDive: '/sdi/ad-click-requirements/' },
  { key: 'messaging', name: 'Real-time messaging and fan-out', pattern: 'Deliver messages and updates to many connected users quickly and in order.', deepDive: '/sd/chat-system/' },
  { key: 'infra', name: 'Infrastructure building blocks', pattern: 'A reusable component other systems depend on: limits, storage, caching, scheduling, crawling.', deepDive: '/sd/rate-limiter/' },
  { key: 'ai', name: 'AI systems', pattern: 'Serve and orchestrate model calls: GPUs, streaming, retrieval, cost and safety.', deepDive: '/ai/building-a-rag-pipeline/' },
];

export const QUESTIONS: Question[] = [
  // Contended inventory and correctness
  { q: 'Design Ticketmaster (event ticket booking)', companies: ['Meta', 'Amazon', 'Uber'], category: 'inventory', level: 'senior', common: true, link: '/sdi/ticketmaster-requirements/' },
  { q: 'Design a flash sale / limited-inventory checkout', companies: ['Amazon'], category: 'inventory', level: 'senior', link: '/sdi/ticketmaster-at-scale/' },
  { q: 'Design an e-commerce checkout and order system', companies: ['Amazon', 'Stripe'], category: 'inventory', level: 'senior', common: true, link: '/sdi/ticketmaster-at-scale/' },
  { q: 'Design a hotel / Airbnb booking system', companies: ['Airbnb', 'Amazon', 'Google'], category: 'inventory', level: 'senior', common: true, link: '/sdi/ticketmaster-at-scale/' },
  { q: 'Design a payment system', companies: ['Stripe', 'Amazon', 'Uber', 'Meta'], category: 'inventory', level: 'senior', common: true, link: '/sdi/payment-system-design/' },
  { q: 'Design a double-entry ledger', companies: ['Stripe'], category: 'inventory', level: 'staff', link: '/sdi/payment-system-design/' },
  { q: 'Design idempotent payment APIs and webhooks', companies: ['Stripe'], category: 'inventory', level: 'senior', link: '/sdi/payment-system-deep-dives/' },
  { q: 'Design Amazon Locker / parcel slot reservation', companies: ['Amazon'], category: 'inventory', level: 'mid', link: '/sdi/ticketmaster-at-scale/' },
  { q: 'Design an online auction (eBay-style bidding)', companies: ['Amazon', 'Meta'], category: 'inventory', level: 'senior', link: '/sdi/ticketmaster-at-scale/' },

  // Geospatial and real-time matching
  { q: 'Design Uber / Lyft ride hailing', companies: ['Uber', 'Google', 'Meta', 'Amazon'], category: 'geo', level: 'senior', common: true, link: '/sdi/uber-requirements/' },
  { q: 'Design Yelp / nearby places search', companies: ['Meta', 'Google', 'Uber'], category: 'geo', level: 'mid', common: true, link: '/sdi/uber-at-scale/' },
  { q: 'Design Google Maps routing and ETA', companies: ['Google', 'Uber'], category: 'geo', level: 'staff', link: '/sdi/uber-at-scale/' },
  { q: 'Design a food delivery platform', companies: ['Uber', 'Amazon'], category: 'geo', level: 'senior', link: '/sdi/uber-at-scale/' },
  { q: 'Design surge pricing', companies: ['Uber'], category: 'geo', level: 'senior', link: '/sdi/uber-deep-dives/' },
  { q: 'Design geofencing and location alerts', companies: ['Uber', 'Google'], category: 'geo', level: 'senior', link: '/sdi/uber-at-scale/' },
  { q: 'Design Find My Friends / live location sharing', companies: ['Meta', 'Google'], category: 'geo', level: 'mid', link: '/sdi/uber-at-scale/' },

  // Media upload, processing and delivery
  { q: 'Design YouTube', companies: ['Google', 'Meta', 'Microsoft'], category: 'media', level: 'senior', common: true, link: '/sdi/youtube-requirements/' },
  { q: 'Design Netflix video streaming', companies: ['Netflix', 'Amazon'], category: 'media', level: 'senior', common: true, link: '/sdi/youtube-at-scale/' },
  { q: 'Design Instagram (photo upload and feed)', companies: ['Meta'], category: 'media', level: 'senior', common: true, link: '/sdi/youtube-at-scale/' },
  { q: 'Design Spotify / music streaming', companies: ['Google', 'Amazon'], category: 'media', level: 'senior', link: '/sdi/youtube-at-scale/' },
  { q: 'Design a video live-streaming platform (Twitch)', companies: ['Amazon', 'Meta', 'Google'], category: 'media', level: 'staff', link: '/sdi/youtube-at-scale/' },
  { q: 'Design an image hosting / CDN service', companies: ['Google', 'Microsoft'], category: 'media', level: 'mid', link: '/sd/object-storage-cdn/' },

  // Sync, collaboration and storage
  { q: 'Design Google Docs (collaborative editing)', companies: ['Google', 'Microsoft', 'Meta'], category: 'sync', level: 'staff', common: true, link: '/sdi/docs-dropbox-requirements/' },
  { q: 'Design Dropbox / Google Drive / OneDrive', companies: ['Microsoft', 'Google', 'Amazon', 'Meta'], category: 'sync', level: 'senior', common: true, link: '/sdi/docs-dropbox-requirements/' },
  { q: 'Design a file storage system like S3', companies: ['Amazon', 'Meta', 'Google'], category: 'sync', level: 'staff', link: '/sd/object-storage-cdn/' },
  { q: 'Design a calendar and meeting scheduler (Outlook)', companies: ['Microsoft', 'Google'], category: 'sync', level: 'senior', link: '/sdi/docs-dropbox-at-scale/' },
  { q: 'Design Figma / a collaborative whiteboard', companies: ['Google', 'Microsoft'], category: 'sync', level: 'staff', link: '/sdi/docs-dropbox-at-scale/' },
  { q: 'Design an offline-first notes app (Notion)', companies: ['Microsoft', 'Google'], category: 'sync', level: 'senior', link: '/sdi/docs-dropbox-at-scale/' },

  // Stream aggregation and analytics
  { q: 'Design an ad-click event aggregator', companies: ['Meta', 'Google', 'Amazon'], category: 'aggregation', level: 'senior', common: true, link: '/sdi/ad-click-requirements/' },
  { q: 'Design top-K / trending (YouTube views, hashtags)', companies: ['Google', 'Meta', 'Amazon'], category: 'aggregation', level: 'senior', common: true, link: '/sdi/ad-click-deep-dives/' },
  { q: 'Design a real-time leaderboard', companies: ['Meta', 'Amazon'], category: 'aggregation', level: 'mid', link: '/sdi/ad-click-at-scale/' },
  { q: 'Design a metrics and monitoring system', companies: ['Netflix', 'Google', 'Microsoft', 'Uber'], category: 'aggregation', level: 'senior', common: true, link: '/sdi/ad-click-at-scale/' },
  { q: 'Design an A/B testing platform', companies: ['Netflix', 'Meta', 'Airbnb'], category: 'aggregation', level: 'staff', link: '/sdi/ad-click-at-scale/' },
  { q: 'Design usage metering and billing', companies: ['Stripe', 'Amazon', 'Microsoft'], category: 'aggregation', level: 'senior', link: '/sdi/ad-click-at-scale/' },
  { q: 'Design a LeetCode judge and contest leaderboard', companies: ['Meta', 'Amazon'], category: 'aggregation', level: 'senior', link: '/sdi/ad-click-at-scale/' },

  // Real-time messaging and fan-out (Volume V)
  { q: 'Design WhatsApp / Messenger', companies: ['Meta', 'Microsoft', 'Amazon'], category: 'messaging', level: 'senior', common: true, link: '/sd/chat-system/' },
  { q: 'Design the Facebook / Twitter news feed', companies: ['Meta', 'Google', 'Amazon'], category: 'messaging', level: 'senior', common: true, link: '/sd/news-feed/' },
  { q: 'Design Facebook Live comments', companies: ['Meta'], category: 'messaging', level: 'senior', common: true, link: '/sdi/live-comments-design/' },
  { q: 'Design Slack / Teams chat with presence', companies: ['Microsoft', 'OpenAI'], category: 'messaging', level: 'senior', link: '/sd/chat-system/' },
  { q: 'Design a notification service', companies: ['Amazon', 'Meta', 'Uber'], category: 'messaging', level: 'mid', common: true, link: '/sd/notification-service/' },
  { q: 'Design post search for a social network', companies: ['Meta'], category: 'messaging', level: 'senior', link: '/sd/search-engines/' },

  // Infrastructure building blocks
  { q: 'Design a URL shortener', companies: ['Amazon', 'Google', 'Meta', 'Microsoft'], category: 'infra', level: 'mid', common: true, link: '/sd/url-shortener/' },
  { q: 'Design a rate limiter', companies: ['Amazon', 'Microsoft', 'Stripe', 'Google'], category: 'infra', level: 'mid', common: true, link: '/sd/rate-limiter/' },
  { q: 'Design a distributed key-value store', companies: ['Google', 'Amazon'], category: 'infra', level: 'staff', link: '/sd/consistent-hashing/' },
  { q: 'Design a distributed cache', companies: ['Microsoft', 'Amazon'], category: 'infra', level: 'senior', link: '/sd/caching/' },
  { q: 'Design a distributed job scheduler', companies: ['Netflix', 'Amazon', 'Google'], category: 'infra', level: 'senior', common: true, link: '/sdi/job-scheduler-design/' },
  { q: 'Design a web crawler', companies: ['Google', 'OpenAI', 'Amazon'], category: 'infra', level: 'senior', common: true, link: '/sdi/web-crawler-design/' },
  { q: 'Design search typeahead / autocomplete', companies: ['Google', 'Amazon', 'Meta'], category: 'infra', level: 'senior', link: '/sdi/typeahead-design/' },

  // AI systems
  { q: 'Design ChatGPT (a chat product on an LLM)', companies: ['OpenAI', 'Google', 'Microsoft'], category: 'ai', level: 'senior', link: '/ai/design-chat-assistant-product/' },
  { q: 'Design an LLM inference / serving platform', companies: ['OpenAI', 'Google'], category: 'ai', level: 'staff', link: '/ai/design-llm-inference-platform/' },
  { q: 'Design a RAG assistant over company documents', companies: ['OpenAI', 'Microsoft', 'Amazon'], category: 'ai', level: 'senior', link: '/ai/case-support-assistant/' },
  { q: 'Design a recommendation system', companies: ['Netflix', 'Amazon', 'Meta', 'Google'], category: 'ai', level: 'staff', common: true, link: '/ai/design-recommendation-system/' },
  { q: 'Design search ranking for an e-commerce site', companies: ['Amazon', 'Google', 'Airbnb'], category: 'ai', level: 'staff', link: '/ai/design-search-ranking/' },
];
