import { useEffect, useState } from 'react';
import { ExploreBar, type AppRoute } from './components/ExploreBar';
import {
  WireframeSwitcher,
  type WireframeVersion,
} from './components/WireframePrimitives';
import { VersionA } from './wireframes/VersionA';
import { VersionB } from './wireframes/VersionB';
import { VersionC } from './wireframes/VersionC';
import { DirA } from './directions/dir-a/DirA';
import { DirB } from './directions/dir-b/DirB';
import { DirC } from './directions/dir-c/DirC';
import { DirD } from './directions/dir-d/DirD';

const VALID_ROUTES = new Set<AppRoute>(['/wireframe', '/dir-a', '/dir-b', '/dir-c', '/dir-d']);

function readInitialRoute(): AppRoute {
  const params = new URLSearchParams(window.location.search);
  const queryRoute = params.get('route');
  if (queryRoute && VALID_ROUTES.has(`/${queryRoute.replace(/^\//, '')}` as AppRoute)) {
    return `/${queryRoute.replace(/^\//, '')}` as AppRoute;
  }
  const path = window.location.pathname as AppRoute;
  if (VALID_ROUTES.has(path)) return path;
  if (params.has('v')) return '/wireframe';
  return '/dir-d';
}

function readInitialVersion(): WireframeVersion {
  const param = new URLSearchParams(window.location.search).get('v')?.toLowerCase();
  if (param === 'b' || param === 'c') return param;
  return 'a';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(readInitialRoute);
  const [wfVersion, setWfVersion] = useState<WireframeVersion>(readInitialVersion);
  const [grayscale, setGrayscale] = useState(false);
  const [showRhythm, setShowRhythm] = useState(
    () => new URLSearchParams(window.location.search).get('rhythm') === '1'
  );
  const isCleanCapture = new URLSearchParams(window.location.search).get('clean') === '1';

  useEffect(() => {
    const onPopState = () => {
      setRoute(readInitialRoute());
      setWfVersion(readInitialVersion());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = (nextRoute: AppRoute) => {
    const params = new URLSearchParams(window.location.search);
    params.delete('route');
    const query = params.toString();
    window.history.pushState({}, '', `${nextRoute}${query ? `?${query}` : ''}`);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleVersionChange = (next: WireframeVersion) => {
    setWfVersion(next);
    const params = new URLSearchParams(window.location.search);
    params.set('v', next);
    const query = params.toString();
    window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleToggleRhythm = () => {
    setShowRhythm((prev) => {
      const next = !prev;
      const params = new URLSearchParams(window.location.search);
      if (next) params.set('rhythm', '1');
      else params.delete('rhythm');
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
      return next;
    });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white">
      <main
        className={showRhythm ? 'elvtd-rhythm-overlay' : undefined}
        style={grayscale ? { filter: 'grayscale(100%)' } : undefined}
      >
        {route === '/wireframe' && (
          <>
            {wfVersion === 'a' && <VersionA />}
            {wfVersion === 'b' && <VersionB />}
            {wfVersion === 'c' && <VersionC />}
          </>
        )}
        {route === '/dir-a' && <DirA />}
        {route === '/dir-b' && <DirB />}
        {route === '/dir-c' && <DirC />}
        {route === '/dir-d' && <DirD />}
      </main>

      {!isCleanCapture && (
        <>
          {route === '/wireframe' && (
            <WireframeSwitcher
              version={wfVersion}
              onChangeVersion={handleVersionChange}
              showRhythm={showRhythm}
              onToggleRhythm={handleToggleRhythm}
            />
          )}
          <ExploreBar
            route={route}
            onNavigate={navigateRoute}
            grayscale={grayscale}
            onToggleGrayscale={() => setGrayscale((v) => !v)}
            showRhythm={showRhythm}
            onToggleRhythm={handleToggleRhythm}
          />
        </>
      )}
    </div>
  );
}
