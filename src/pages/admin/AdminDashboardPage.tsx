import { useCallback, useState } from 'react';
import { useEffect } from 'react';
import {
  Archive,
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import BackupPanel from '../../components/BackupPanel';
import { useCurriculum } from '../../context/CurriculumContext';
import { api } from '../../lib/api';
import type { AdminSection } from '../../router/navigation';
import type {
  AdminOverviewResponse,
  TopicContentBundle,
} from '../../types/cms';
import TopicPage from '../TopicPage';
import CurriculumManagerView, {
  type CurriculumJumpTarget,
} from './views/CurriculumManagerView';
import DashboardOverviewView from './views/DashboardOverviewView';

interface AdminDashboardPageProps {
  section: AdminSection;
  onNavigate: (path: string) => void;
}

const ADMIN_NAV: {
  id: AdminSection;
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/admin',
    icon: LayoutDashboard,
  },
  {
    id: 'curriculum',
    label: 'Curriculum',
    path: '/admin/curriculum',
    icon: BookOpen,
  },
];

export default function AdminDashboardPage({
  section,
  onNavigate,
}: AdminDashboardPageProps) {
  const { refreshCurriculum } = useCurriculum();
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [jumpTarget, setJumpTarget] = useState<CurriculumJumpTarget | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  // Preview Modal State
  const [previewBundle, setPreviewBundle] = useState<TopicContentBundle | null>(
    null
  );

  // Delete Confirmation Modal State
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadOverview = useCallback(async () => {
    const data = await api.getAdminOverview();
    setOverview(data);
    await refreshCurriculum();
  }, [refreshCurriculum]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleOpenPreview = async (topicId: string) => {
    const bundle = await api.getAdminTopicContent(topicId);
    setPreviewBundle(bundle);
  };

  const handleOpenCurriculumTarget = (
    type: 'subject' | 'grade' | 'category' | 'topic',
    id?: string
  ) => {
    setJumpTarget({ type, id, nonce: Date.now() });
    onNavigate('/admin/curriculum');
  };

  const handleEditTopicContent = (topicId: string) => {
    setJumpTarget({ type: 'topic', id: topicId, nonce: Date.now() });
    onNavigate('/admin/curriculum');
  };

  const handleConsumeJumpTarget = useCallback(() => {
    setJumpTarget(null);
  }, []);

  const handleRequestDelete = (
    title: string,
    message: string,
    onConfirm: () => Promise<void>
  ) => {
    setConfirmState({ title, message, onConfirm });
  };

  const currentNavItem =
    ADMIN_NAV.find((n) => n.id === section) || ADMIN_NAV[0];

  return (
    <div className="min-h-screen bg-[#0A1628] text-slate-100 flex">
      {/* Desktop Sidebar (2 Sections: Dashboard, Curriculum) */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-[#0D1C34] border-r border-[#1E3659] p-4">
        <div className="flex flex-col gap-6">
          <div className="px-2 pt-1">
            <div className="text-base font-bold tracking-tight text-white leading-snug">
              Solve<span className="text-teal-400">Quant</span>{' '}
              <span className="text-slate-300 font-medium">
                Learning Companion
              </span>
            </div>
            <div className="text-xs font-medium text-slate-400 mt-0.5">
              Admin Dashboard
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Admin sections">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-xl border transition-colors ${
                    active
                      ? 'bg-teal-500/15 border-teal-400/50 text-teal-100 font-semibold'
                      : 'border-transparent text-slate-300 hover:bg-[#142847] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar across desktop and mobile */}
        <header className="sticky top-0 z-30 h-16 bg-[#0D1C34]/95 backdrop-blur-sm border-b border-[#1E3659] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label="Toggle admin menu"
              className="lg:hidden p-2 rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400">Admin</span>
              <span className="text-slate-600">/</span>
              <span className="font-semibold text-white truncate">
                {currentNavItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/50 text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
              <span>Backup &amp; Restore</span>
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/50 text-sky-200 hover:text-white transition-colors"
            >
              <span>View Learner Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden bg-[#0F1E36] border-b border-[#1E3659] px-4 py-3 flex flex-col gap-1.5"
            aria-label="Mobile admin navigation"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate(item.path);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg border ${
                    active
                      ? 'bg-teal-500/15 border-teal-400/50 text-teal-100'
                      : 'border-[#1E3659] bg-[#142847] text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        )}

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!overview ? (
            <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-8 text-center text-sm text-slate-400">
              Loading platform overview...
            </div>
          ) : (
            <>
              {section === 'dashboard' && (
                <DashboardOverviewView
                  overview={overview}
                  onOpenCurriculumTarget={handleOpenCurriculumTarget}
                  onEditTopicContent={handleEditTopicContent}
                  onPreviewTopic={handleOpenPreview}
                />
              )}

              {section === 'curriculum' && (
                <CurriculumManagerView
                  overview={overview}
                  jumpTarget={jumpTarget}
                  onConsumeJumpTarget={handleConsumeJumpTarget}
                  onRefresh={loadOverview}
                  onPreviewTopic={handleOpenPreview}
                  onConfirmDelete={handleRequestDelete}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Backup & Restore Modal */}
      {backupModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Backup & Restore"
        >
          <div className="w-full max-w-lg flex flex-col gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setBackupModalOpen(false)}
                aria-label="Close Backup & Restore"
                className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <BackupPanel onRestored={loadOverview} />
            </div>
          </div>
        </div>
      )}

      {/* Topic Preview Modal */}
      {previewBundle && (
        <div
          className="fixed inset-0 z-50 bg-[#07101E]/95 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Topic Preview"
        >
          <div className="sticky top-0 z-40 bg-[#0D1C34] border-b border-teal-400/40 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="font-semibold text-teal-300">
                Admin Topic Preview
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-300">
                Status:{' '}
                {previewBundle.topic.status === 'published'
                  ? 'Published'
                  : 'Draft (not visible to learners yet)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewBundle(null)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-white hover:border-teal-400 cursor-pointer"
            >
              Close Preview
            </button>
          </div>
          <TopicPage previewBundle={previewBundle} onNavigate={onNavigate} />
        </div>
      )}

      {/* Confirmation Delete Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={confirmState.title}
        >
          <div className="w-full max-w-md bg-[#0F1E36] border border-[#233B61] rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-white">
              {confirmState.title}
            </h2>
            <p className="text-sm text-slate-300">{confirmState.message}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await confirmState.onConfirm();
                    setConfirmState(null);
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
