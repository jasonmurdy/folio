import { useState, useEffect, lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useParams,
  useNavigate,
} from 'react-router-dom';
import { PublicViewer } from './pages/PublicViewer';
import { BookshelfPage } from './pages/BookshelfPage';
import { AuthGate } from './components/AuthGate';
import { getBookletById, saveBooklet } from './lib/supabase';
import { MOCK_BOOKLET } from './data/mockBooklet';
import type { Booklet } from './types/booklet';

const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((m) => ({ default: m.Dashboard }))
);

const EditorPage = lazy(() =>
  import('./pages/EditorPage').then((m) => ({ default: m.EditorPage }))
);

function StudioEditorRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booklet, setBooklet] = useState<Booklet | null>(null);

  useEffect(() => {
    if (!id) {
      setBooklet(MOCK_BOOKLET);
      return;
    }
    void getBookletById(id).then((found) => {
      setBooklet(found ?? MOCK_BOOKLET);
    });
  }, [id]);

  if (!booklet) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-brand-muted">
        Loading booklet into Studio...
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-brand-muted">
          Loading Visual Booklet Studio...
        </div>
      }
    >
      <EditorPage
        booklet={booklet}
        defaultTheme={MOCK_BOOKLET.theme}
        onSave={(updated) => {
          setBooklet(updated);
          void saveBooklet(updated);
        }}
        onExit={() => navigate('/dashboard')}
      />
    </Suspense>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicViewer />} />
        <Route
          path="/dashboard"
          element={
            <AuthGate>
              {({ userEmail, signOut }) => (
                <Suspense
                  fallback={
                    <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-brand-muted">
                      Loading Studio Dashboard...
                    </div>
                  }
                >
                  <Dashboard userEmail={userEmail} onSignOut={signOut} />
                </Suspense>
              )}
            </AuthGate>
          }
        />
        <Route
          path="/studio/:id"
          element={
            <AuthGate>{() => <StudioEditorRoute />}</AuthGate>
          }
        />
        <Route path="/shelf/:clientSlug" element={<BookshelfPage />} />
        <Route path="/:slug" element={<PublicViewer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
