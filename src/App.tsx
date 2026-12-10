import AdminGate from './components/AdminGate';
import Navbar from './components/Navbar';
import { CurriculumProvider } from './context/CurriculumContext';
import CategoryPage from './pages/CategoryPage';
import ExploreTopicsPage from './pages/ExploreTopicsPage';
import GradePage from './pages/GradePage';
import GradePathwaysPage from './pages/GradePathwaysPage';
import HomePage from './pages/HomePage';
import StreamGradesPage from './pages/StreamGradesPage';
import TopicPage from './pages/TopicPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import { useAppRoute } from './router/navigation';

function AppShell() {
  const { route, navigate } = useAppRoute();

  if (route.page === 'admin') {
    return (
      <AdminGate onNavigate={navigate}>
        <AdminDashboardPage section={route.section} onNavigate={navigate} />
      </AdminGate>
    );
  }

  const renderLearnerPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'explore':
        return <ExploreTopicsPage onNavigate={navigate} />;
      case 'category':
        return (
          <CategoryPage
            streamId={route.streamId}
            categorySlug={route.categorySlug}
            onNavigate={navigate}
          />
        );
      case 'pathways':
        return <GradePathwaysPage onNavigate={navigate} />;
      case 'stream-grades':
        return (
          <StreamGradesPage streamId={route.streamId} onNavigate={navigate} />
        );
      case 'grade':
        return (
          <GradePage
            streamId={route.streamId}
            grade={route.grade}
            onNavigate={navigate}
          />
        );
      case 'topic':
        return <TopicPage topicSlug={route.topicSlug} onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A1628] text-slate-100">
      <Navbar route={route} onNavigate={navigate} />
      <main className="flex-1">{renderLearnerPage()}</main>
    </div>
  );
}

export default function App() {
  return (
    <CurriculumProvider>
      <AppShell />
    </CurriculumProvider>
  );
}
