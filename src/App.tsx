import { lazy, Suspense, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import GalleryPage from './pages/GalleryPage';
import { LoadBoundary } from './components/LoadFailed';
import { getDetailPage, loadDetailPage } from './pages/loadDetailPage';

// The controls and the export panel make up a good part of the site's code, and the home page needs neither.
const LazyDetailPage = lazy(loadDetailPage);

function DetailRoute() {
  // Chosen once, so the page is not remounted when the code arrives.
  const [Page] = useState(() => getDetailPage() ?? LazyDetailPage);
  return (
    <LoadBoundary>
      <Suspense fallback={<div className="h-[calc(100dvh-65px)] bg-black" />}>
        <Page />
      </Suspense>
    </LoadBoundary>
  );
}

function App() {
  return (
    <Routes>
      {/* One route for both languages, so switching keeps the page and its settings mounted. */}
      <Route path="/zh?" element={<Layout />}>
        <Route index element={<GalleryPage />} />
        <Route path="bg/:id" element={<DetailRoute />} />
      </Route>
    </Routes>
  );
}

export default App;
