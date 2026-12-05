import { Suspense, lazy, useEffect, useRef } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import About from './pages/About.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { useHashRoute } from './hooks/useHashRoute.js';
import { usePageView } from './analytics.js';
import { useFeature } from './features.js';

// Heavier / less-visited pages are split into their own chunks
const Data = lazy(() => import('./pages/Data.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Citation = lazy(() => import('./pages/Citation.jsx'));
const Visitors = lazy(() => import('./pages/Visitors.jsx'));

const TITLES = { about: 'About', data: 'Data browser', contact: 'Contact', citation: 'Citation', visitors: 'Site visitors' };

export default function App() {
  const route = useHashRoute();
  const visitsOn = useFeature('visits');
  // Old "#stats" links open the Statistics tab of the Data page.
  let page = route.page === 'stats' ? 'data' : route.page;
  const params = route.page === 'stats' ? new URLSearchParams('view=stats') : route.params;
  // The visitor statistics page exists only while its feature is on.
  if (page === 'visitors' && !visitsOn) page = 'about';
  usePageView(page);
  const prev = useRef(page);

  useEffect(() => {
    document.title = `${TITLES[page]} · Mesothelioma Spatial Atlas`;
    if (prev.current !== page) window.scrollTo({ top: 0 });
    prev.current = page;
  }, [page]);

  return (
    <>
      <Header page={page} />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={page}>
        <Suspense fallback={<div className="container page-loading" role="status">Loading…</div>}>
          {page === 'about' && <About />}
          {page === 'data' && <Data params={params} />}
          {page === 'contact' && <Contact />}
          {page === 'citation' && <Citation />}
          {page === 'visitors' && <Visitors />}
        </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
