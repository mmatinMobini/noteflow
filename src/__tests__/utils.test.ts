import { describe, it, expect } from 'vitest';
import { generateId, formatDate, getWordCount, getCharCount, truncate, stripMarkdown } from '@/utils';

describe('utils', () => {
  describe('generateId', () => {
    it('should generate a string id', () => {
      const id = generateId();
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });

    it('should generate unique ids', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
    });
  });

  describe('formatDate', () => {
    it('should return "Just now" for recent dates', () => {
      const now = new Date().toISOString();
      expect(formatDate(now)).toBe('Just now');
    });
  });

  describe('getWordCount', () => {
    it('should count words correctly', () => {
      expect(getWordCount('')).toBe(0);
      expect(getWordCount('hello')).toBe(1);
      expect(getWordCount('hello world')).toBe(2);
      expect(getWordCount('  hello   world  ')).toBe(2);
    });
  });

  describe('getCharCount', () => {
    it('should count characters', () => {
      expect(getCharCount('')).toBe(0);
      expect(getCharCount('hello')).toBe(5);
    });
  });

  describe('truncate', () => {
    it('should truncate long strings', () => {
      expect(truncate('hello', 3)).toBe('hel...');
      expect(truncate('hello', 10)).toBe('hello');
    });
  });

  describe('stripMarkdown', () => {
    it('should strip markdown formatting', () => {
      expect(stripMarkdown('# Hello')).toBe('Hello');
      expect(stripMarkdown('**bold**')).toBe('bold');
      expect(stripMarkdown('*italic*')).toBe('italic');
      expect(stripMarkdown('`code`')).toBe('code');
      expect(stripMarkdown('[link](url)')).toBe('link');
      expect(stripMarkdown('- item')).toBe('item');
    });
  });
});
