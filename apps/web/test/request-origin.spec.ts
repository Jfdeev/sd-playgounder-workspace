import { describe, expect, it } from 'vitest';
import { originFromHeaders } from '../src/lib/request-origin';

const headers = (values: Record<string, string>) => new Headers(values);

describe('originFromHeaders', () => {
  it('atrás de proxy usa x-forwarded-host e x-forwarded-proto (primeiro valor)', () => {
    expect(originFromHeaders(headers({ host: 'interno:3000', 'x-forwarded-host': 'sdp.vercel.app, outro', 'x-forwarded-proto': 'https, http' }))).toBe(
      'https://sdp.vercel.app',
    );
  });

  it('sem proxy usa o host; localhost é http e o resto https', () => {
    expect(originFromHeaders(headers({ host: 'localhost:3000' }))).toBe('http://localhost:3000');
    expect(originFromHeaders(headers({ host: '127.0.0.1:3000' }))).toBe('http://127.0.0.1:3000');
    expect(originFromHeaders(headers({ host: 'sdp.example.com' }))).toBe('https://sdp.example.com');
  });

  it('sem host devolve null', () => {
    expect(originFromHeaders(headers({}))).toBeNull();
  });
});
