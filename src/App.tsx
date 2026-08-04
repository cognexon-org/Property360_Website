import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useTrials } from './hooks/useTrials';

const AboutPage = lazy(() => import('./components/AboutPage').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then((module) => ({ default: module.ContactPage })));
const LandingPage = lazy(() => import('./components/LandingPage').then((module) => ({ default: module.LandingPage })));
const StudioPage = lazy(() => import('./components/StudioPage').then((module) => ({ default: module.StudioPage })));

type Route = 'home' | 'studio' | 'about' | 'contact';

function currentRoute(): Route {
  const hash = window.location.hash;
  if (hash.startsWith('#studio')) return 'studio';
  if (hash.startsWith('#about')) return 'about';
  if (hash.startsWith('#contact')) return 'contact';
  return 'home';
}

function RouteFallback() {
  return <div className="min-h-screen bg-[#07100f]" aria-label="Loading page" />;
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => currentRoute());
  const { state, activeProject, trialsRemaining, startNewTrial, updateProject, selectProject } = useTrials();

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = currentRoute();
      setRoute(nextRoute);
      if (nextRoute !== 'home') window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route === 'studio' && !activeProject && trialsRemaining > 0) startNewTrial();
  }, [activeProject, route, startNewTrial, trialsRemaining]);

  function openStudio() {
    window.location.hash = 'studio';
    setRoute('studio');
    window.scrollTo({ top: 0 });
  }

  function startTrial() {
    if (trialsRemaining > 0) startNewTrial();
    openStudio();
  }

  function exitStudio() {
    window.location.hash = '';
    setRoute('home');
    window.scrollTo({ top: 0 });
  }

  let page: ReactNode;
  if (route === 'about') page = <AboutPage />;
  else if (route === 'contact') page = <ContactPage />;
  else if (route === 'studio' && activeProject) {
    page = (
      <StudioPage
        project={activeProject}
        projects={state.projects}
        trialsRemaining={trialsRemaining}
        onPersist={updateProject}
        onSelectProject={selectProject}
        onNewTrial={() => Boolean(startNewTrial())}
        onExit={exitStudio}
      />
    );
  } else {
    page = (
      <LandingPage
        trialsUsed={state.used}
        trialsRemaining={trialsRemaining}
        hasProjects={state.projects.length > 0}
        onStart={startTrial}
        onOpenStudio={openStudio}
      />
    );
  }

  return <Suspense fallback={<RouteFallback />}>{page}</Suspense>;
}
