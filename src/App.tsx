import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { LandingPage } from './components/LandingPage';
import { StudioPage } from './components/StudioPage';
import { useTrials } from './hooks/useTrials';

type Route = 'home' | 'studio' | 'about' | 'contact';

function currentRoute(): Route {
  const hash = window.location.hash;
  if (hash.startsWith('#studio')) return 'studio';
  if (hash.startsWith('#about')) return 'about';
  if (hash.startsWith('#contact')) return 'contact';
  return 'home';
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

  if (route === 'about') return <AboutPage />;
  if (route === 'contact') return <ContactPage />;

  if (route === 'studio' && activeProject) {
    return (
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
  }

  return (
    <LandingPage
      trialsUsed={state.used}
      trialsRemaining={trialsRemaining}
      hasProjects={state.projects.length > 0}
      onStart={startTrial}
      onOpenStudio={openStudio}
    />
  );
}
