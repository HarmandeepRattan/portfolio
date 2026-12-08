import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  FolderKanban,
  Briefcase,
  UserCheck,
  Mail,
  LogOut,
  ExternalLink,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { aboutApi, contactApi, projectsApi, servicesApi, skillsApi } from '../../services/api';
import SkillsManager from '../../components/admin/SkillsManager';
import ProjectsManager from '../../components/admin/ProjectsManager';
import ServicesManager from '../../components/admin/ServicesManager';
import AboutManager from '../../components/admin/AboutManager';
import MessagesManager from '../../components/admin/MessagesManager';
import './AdminDashboardPage.css';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'about', label: 'About & Profile', icon: UserCheck },
  { id: 'messages', label: 'Messages', icon: Mail }
];

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [about, setAbout] = useState(null);
  const [messages, setMessages] = useState([]);

  const fetchAllAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [skillsRes, projectsRes, servicesRes, aboutRes, messagesRes] = await Promise.all([
        skillsApi.list(),
        projectsApi.list({ scope: 'admin' }),
        servicesApi.list(),
        aboutApi.get(),
        contactApi.list()
      ]);

      setSkills(skillsRes.data || []);
      setProjects(projectsRes.data || []);
      setServices(servicesRes.data || []);
      setAbout(aboutRes.data || null);
      setMessages(messagesRes.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllAdminData();
  }, [fetchAllAdminData]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const publishedProjects = projects.filter((p) => p.published !== false).length;
  const draftProjects = projects.length - publishedProjects;
  const unreadMessages = messages.filter((m) => m.status === 'new').length;

  const counts = {
    projects: projects.length,
    skills: skills.length,
    services: services.length,
    messages: unreadMessages || messages.length
  };

  const activeTitle = NAV_TABS.find((t) => t.id === activeTab)?.label || 'Overview';

  return (
    <div className="admin-shell">
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="admin-brand">
            <span className="admin-brand-wordmark">
              Rakeshh<span>.</span>
            </span>
            <span className="admin-brand-tag">Admin</span>
          </div>

          <nav className="admin-nav" aria-label="Admin navigation">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                >
                  <span className="admin-nav-btn-left">
                    <Icon size={17} />
                    <span>{tab.label}</span>
                  </span>
                  {counts[tab.id] !== undefined && (
                    <span className="admin-nav-count">{counts[tab.id]}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-side-link">
            <ExternalLink size={16} />
            <span>View Live Portfolio</span>
          </Link>
          <button type="button" className="admin-side-link" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h1 className="admin-topbar-title">{activeTitle}</h1>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-user-pill">
              <span className="admin-user-dot" />
              <span>{admin?.email}</span>
            </div>

            <Link to="/" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} />
              <span>Live Site</span>
            </Link>
          </div>
        </header>

        <div className="admin-content">
          {error && (
            <div className="form-feedback error" style={{ marginBottom: '1.25rem' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="loading-state">Loading studio management console...</div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <>
                  <div className="admin-stats-grid">
                    <div
                      className="admin-stat-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('projects')}
                    >
                      <div className="admin-stat-top">
                        <span>Projects</span>
                        <span className="admin-stat-icon">
                          <FolderKanban size={17} />
                        </span>
                      </div>
                      <div className="admin-stat-value">{projects.length}</div>
                      <div className="admin-stat-sub">
                        {publishedProjects} published · {draftProjects} draft
                      </div>
                    </div>

                    <div
                      className="admin-stat-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('skills')}
                    >
                      <div className="admin-stat-top">
                        <span>Skills</span>
                        <span className="admin-stat-icon">
                          <Sparkles size={17} />
                        </span>
                      </div>
                      <div className="admin-stat-value">{skills.length}</div>
                      <div className="admin-stat-sub">Active creative disciplines</div>
                    </div>

                    <div
                      className="admin-stat-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('services')}
                    >
                      <div className="admin-stat-top">
                        <span>Services</span>
                        <span className="admin-stat-icon">
                          <Briefcase size={17} />
                        </span>
                      </div>
                      <div className="admin-stat-value">{services.length}</div>
                      <div className="admin-stat-sub">Client offerings live</div>
                    </div>

                    <div
                      className="admin-stat-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('messages')}
                    >
                      <div className="admin-stat-top">
                        <span>Messages</span>
                        <span className="admin-stat-icon">
                          <Mail size={17} />
                        </span>
                      </div>
                      <div className="admin-stat-value">{messages.length}</div>
                      <div className="admin-stat-sub">{unreadMessages} unread enquiries</div>
                    </div>
                  </div>

                  <div className="admin-panel-grid">
                    <div className="admin-card">
                      <div className="admin-card-header">
                        <h2 className="admin-card-title">Recent Client Enquiries</h2>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setActiveTab('messages')}
                        >
                          Open Inbox
                        </button>
                      </div>
                      <div className="admin-list">
                        {messages.length === 0 ? (
                          <div className="empty-state">No client messages yet.</div>
                        ) : (
                          messages.slice(0, 4).map((msg) => (
                            <div key={msg._id} className="admin-item">
                              <div className="admin-item-main">
                                <div>
                                  <div className="admin-item-title">{msg.name}</div>
                                  <div className="admin-item-meta">
                                    <span>{msg.serviceInterest}</span>
                                    <span
                                      className={`status-badge ${msg.status === 'new' ? 'new' : 'published'}`}
                                    >
                                      {msg.status}
                                    </span>
                                  </div>
                                  <p className="admin-item-desc">{msg.message}</p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="admin-card">
                      <div className="admin-card-header">
                        <h2 className="admin-card-title">Recent Projects</h2>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setActiveTab('projects')}
                        >
                          Manage Projects
                        </button>
                      </div>
                      <div className="admin-list">
                        {projects.slice(0, 4).map((proj) => (
                          <div key={proj._id} className="admin-item">
                            <div className="admin-item-main">
                              <img src={proj.imageUrl} alt={proj.title} className="admin-thumb" />
                              <div>
                                <div className="admin-item-title">{proj.title}</div>
                                <div className="admin-item-meta">
                                  <span>{proj.category}</span>
                                  <span
                                    className={`status-badge ${proj.published !== false ? 'published' : 'draft'}`}
                                  >
                                    {proj.published !== false ? 'Published' : 'Draft'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'projects' && (
                <ProjectsManager projects={projects} onRefresh={fetchAllAdminData} />
              )}

              {activeTab === 'skills' && (
                <SkillsManager skills={skills} onRefresh={fetchAllAdminData} />
              )}

              {activeTab === 'services' && (
                <ServicesManager services={services} onRefresh={fetchAllAdminData} />
              )}

              {activeTab === 'about' && (
                <AboutManager about={about} onRefresh={fetchAllAdminData} />
              )}

              {activeTab === 'messages' && (
                <MessagesManager messages={messages} onRefresh={fetchAllAdminData} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
