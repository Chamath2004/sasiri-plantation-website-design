import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { NOT_FOUND, normalizePath, PAGES } from '../utils/seo';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    document.title = (PAGES[normalizePath(pathname)] ?? NOT_FOUND).title;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
