import { useCallback, useEffect, useState } from 'react';

export type AdminSection = 'dashboard' | 'curriculum';

export type AppRoute =
  | { page: 'home' }
  | { page: 'explore' }
  | { page: 'category'; streamId: string; categorySlug: string }
  | { page: 'pathways' }
  | { page: 'stream-grades'; streamId: string }
  | { page: 'grade'; streamId: string; grade: number }
  | { page: 'topic'; topicSlug: string }
  | {
      page: 'admin';
      section: AdminSection;
    };

const CURRICULUM_ADMIN_PATHS = new Set([
  'curriculum',
  'content',
  'subjects',
  'grades',
  'categories',
  'topics',
]);

export function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { page: 'home' };
  }

  if (clean === '/admin' || clean.startsWith('/admin/')) {
    const sub = clean.slice('/admin'.length).replace(/^\/+/, '');
    if (CURRICULUM_ADMIN_PATHS.has(sub)) {
      return { page: 'admin', section: 'curriculum' };
    }
    return { page: 'admin', section: 'dashboard' };
  }

  if (clean === '/explore') {
    return { page: 'explore' };
  }

  if (clean.startsWith('/explore/')) {
    const parts = clean.slice('/explore/'.length).split('/').filter(Boolean);
    if (parts.length === 2) {
      return {
        page: 'category',
        streamId: decodeURIComponent(parts[0]),
        categorySlug: decodeURIComponent(parts[1]),
      };
    }
    return { page: 'explore' };
  }

  if (clean === '/pathways') {
    return { page: 'pathways' };
  }

  if (clean.startsWith('/pathways/')) {
    const parts = clean.slice('/pathways/'.length).split('/').filter(Boolean);
    if (parts.length === 1) {
      return { page: 'stream-grades', streamId: decodeURIComponent(parts[0]) };
    }
    if (parts.length === 2 && parts[1].startsWith('grade-')) {
      const rawNum = Number(parts[1].slice('grade-'.length));
      if (Number.isFinite(rawNum)) {
        return {
          page: 'grade',
          streamId: decodeURIComponent(parts[0]),
          grade: rawNum,
        };
      }
    }
    if (parts.length >= 1) {
      return { page: 'stream-grades', streamId: decodeURIComponent(parts[0]) };
    }
    return { page: 'pathways' };
  }

  if (clean.startsWith('/topics/')) {
    const slug = decodeURIComponent(clean.slice('/topics/'.length));
    if (slug) {
      return { page: 'topic', topicSlug: slug };
    }
    return { page: 'explore' };
  }

  return { page: 'home' };
}

export function navigateTo(path: string) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseRoute(window.location.pathname)
      : { page: 'home' }
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return { route, navigate };
}
