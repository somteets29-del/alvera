import { useEffect, useState } from 'react';
import { About } from './components/About';
import { AdminPage } from './components/AdminPage';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Process } from './components/Process';
import { Projects } from './components/Projects';
import { Services } from './components/Services';
import { TrustSection } from './components/TrustSection';
import { SERVICES } from './data/content';
import { useStudioCatalog } from './lib/studioStore';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/admin' ||
    window.location.pathname === '/admin/' ||
    window.location.hash === '#/admin'
  );
}

export function App() {
  const [selectedService, setSelectedService] = useState<string>(SERVICES[0].formOptionValue);
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const { visibleGalleryItems, heroMedia, aboutMedia } = useStudioCatalog();

  useEffect(() => {
    const syncRoute = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setAdminRoute(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectService = (serviceType: string) => {
    setSelectedService(serviceType);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  if (adminRoute) {
    return <AdminPage onNavigateHome={() => navigateTo('/')} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EC] text-[#292824]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#292824] focus:text-[#F5F2EC] focus:text-xs focus:uppercase focus:tracking-widest"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Hero imageSrc={heroMedia.imageSrc} imageAlt={heroMedia.alt} />
        <About imageSrc={aboutMedia.imageSrc} imageAlt={aboutMedia.alt} />
        <Projects items={visibleGalleryItems} />
        <Services onSelectService={handleSelectService} />
        <Process />
        <TrustSection />
        <Contact preselectedService={selectedService} />
      </main>

      <Footer onNavigateAdmin={() => navigateTo('/admin')} />
    </div>
  );
}

export default App;
