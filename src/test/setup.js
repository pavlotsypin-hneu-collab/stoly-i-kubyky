// Перед кожним тестом — чистий LocalStorage і свіжі демо-дані
import { beforeEach } from 'vitest';
import { initStorage } from '../data/storage.js';

beforeEach(() => {
  localStorage.clear();
  initStorage();
});
