import { useState, useEffect, useCallback, useRef } from 'react';
import ChatWindow from '../components/ChatWindow';
import ChatInput from '../components/ChatInput';
import DocumentList from '../components/DocumentList';
import { queryAPI, documentsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import { Avatar } from '@/components/avatar';
import {
  Dropdown,
  DropdownButton,
  DropdownDivider,
  DropdownItem,
  DropdownLabel,
  DropdownMenu,
} from '@/components/dropdown';
import { Navbar, NavbarItem, NavbarSection, NavbarSpacer } from '@/components/navbar';
import {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarHeader,
  SidebarHeading,
  SidebarItem,
  SidebarLabel,
  SidebarSection,
  SidebarSpacer,
} from '@/components/sidebar';
import { SidebarLayout } from '@/components/sidebar-layout';

import {
  ArrowRightStartOnRectangleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Cog8ToothIcon,
  LightBulbIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@heroicons/react/16/solid';
import {
  ChatBubbleLeftIcon,
  Cog6ToothIcon,
  HomeIcon,
  InboxIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  Square2StackIcon,
  TicketIcon,
} from '@heroicons/react/20/solid';

const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  if (compareDate.getTime() === today.getTime()) {
    return 'Today';
  } else if (compareDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};


const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};


export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [isQuerying, setIsQuerying] = useState(false);
  const [sessionId, setSessionId] = useState(() => generateUUID());
  const [activeTab, setActiveTab] = useState('chats'); // chats, documents, history, settings, help, feedback, profile
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchUsage, setSearchUsage] = useState({ search_count: 0, limit: 20, remaining: 20, reset_date: null });

  const fileInputRef = useRef(null);

  const [rating, setRating] = useState(null);
  const [category, setCategory] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  const handleSubmitFeedback = async () => {
    if (!rating || !category || !feedbackText.trim()) {
      alert("Please fill out all fields before submitting.");
      return;
    }
    try {
      // Assuming authAPI has submitFeedback method
      // if authAPI is not imported, we can use the main api instance if needed
      // Actually we added it to authAPI in client.js
      const { authAPI } = await import('../api/client');
      await authAPI.submitFeedback(rating, category, feedbackText);
      alert("Feedback submitted successfully!");
      setRating(null);
      setCategory(null);
      setFeedbackText('');
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback. Please try again.");
    }
  };

  const setCurrentChatId = setSessionId;

  const loadChat = async (chatId) => {
    setIsQuerying(true);
    try {
      setCurrentChatId(chatId);
      const token = localStorage.getItem('researchmind_token') || '';
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.get(`${API_URL}/chats/${chatId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data.messages); // load into chat window
    } catch (error) {
      console.error('Failed to load chat:', error);
    } finally {
      setIsQuerying(false);
    }
  };

  // Load user sessions
  const loadSessions = useCallback(async () => {
    try {
      const response = await queryAPI.getSessions();
      setSessions(response.data);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  }, []);

  // Load documents
  const loadDocuments = useCallback(async () => {
    setDocsLoading(true);
    try {
      const response = await documentsAPI.list();
      setDocuments(response.data);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setDocsLoading(false);
    }
  }, []);

  // Load search usage
  const loadSearchUsage = useCallback(async () => {
    try {
      const response = await queryAPI.getSearchUsage();
      setSearchUsage(response.data);
    } catch (err) {
      console.error('Failed to load search usage:', err);
    }
  }, []);

  useEffect(() => {
    loadSessions();
    loadDocuments();
    loadSearchUsage();
  }, [loadSessions, loadDocuments, loadSearchUsage]);

  const loadSessionHistory = async (id) => {
    await loadChat(id);
  };

  const startNewChat = () => {
    setMessages([]);
    setSessionId(generateUUID());
    setInputValue('');
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('researchmind_token');
    navigate('/login');
  };

  const setInput = (val) => setInputValue(val);
  const triggerFileUpload = () => triggerFileInput();

  const handleChipClick = (label) => {
    if (label === 'Upload a document') triggerFileUpload();
    else if (label === 'Search the web') setInput('Search the web for: ');
    else if (label === 'Summarize a topic') setInput('Summarize: ');
  };

  const handleDeleteSession = async (id, e) => {
    e?.stopPropagation();
    try {
      await queryAPI.deleteSession(id);
      loadSessions();
      if (sessionId === id) {
        startNewChat();
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const handleSendMessage = async (question) => {
    const userMessage = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMessage]);
    setIsQuerying(true);

    try {
      const response = await queryAPI.ask(question, sessionId);
      const data = response.data;

      const aiMessage = {
        role: 'assistant',
        content: data.answer,
        confidence: data.confidence,
        tool_used: data.tool_used,
        sources: data.sources,
        thinking_trace: data.thinking_trace,
      };
      setMessages((prev) => [...prev, aiMessage]);
      loadSessions();
      loadSearchUsage();
    } catch (err) {
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${
          err.response?.data?.detail || err.message || 'Unknown error'
        }. Please try again.`,
        confidence: 0,
        tool_used: 'None',
        sources: [],
        thinking_trace: [],
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleUploadComplete = (result) => {
    loadDocuments();
    loadSessions();
    
    const uploadMessage = {
      role: 'assistant',
      content: `📄 **${result.filename}** has been processed successfully!\n\n• ${result.chunks} text chunks extracted\n• ${result.pages} pages analyzed\n\nYou can now ask me questions about this document.`,
      confidence: 100,
      tool_used: 'None',
      sources: [],
      thinking_trace: [],
    };
    setMessages((prev) => [...prev, uploadMessage]);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = '';
    setUploading(true);
    setProgress(0);

    try {
      const response = await documentsAPI.upload(file, (percent) => {
        setProgress(percent);
      });
      handleUploadComplete(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (docId) => {
    try {
      await documentsAPI.delete(docId);
      loadDocuments();
    } catch (err) {
      console.error('Failed to delete document:', err);
      alert(err.response?.data?.detail || 'Delete failed');
    }
  };

  const handleQueryDoc = (docId) => {
    setActiveTab('chats');
    setInputValue(`Tell me about this document (id: ${docId}): `);
  };

  const [preferences, setPreferences] = useState({
    showAgentThinking: true,
    showConfidence: true,
    showSources: true,
    autoScroll: true,
  });

  const handlePreferenceChange = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleClearDocuments = async () => {
    if (!window.confirm('Delete ALL uploaded documents? This cannot be undone.')) return;
    try {
      await Promise.all(documents.map(d => documentsAPI.delete(d.id || d._id)));
      loadDocuments();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to clear documents');
    }
  };

  // --- Profile / Password modals ---
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

  const handleSaveUsername = async () => {
    try {
      const token = localStorage.getItem('researchmind_token') || '';
      await axios.patch(`${API_URL}/auth/update-username`, { username: editUsername }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfileMsg('✅ Username updated!');
      setTimeout(() => { setShowEditProfile(false); setProfileMsg(''); }, 1200);
    } catch (err) {
      setProfileMsg('❌ ' + (err.response?.data?.detail || 'Update failed'));
    }
  };

  const handleChangePassword = async () => {
    if (pwForm.next !== pwForm.confirm) { setPwMsg('❌ New passwords do not match'); return; }
    if (pwForm.next.length < 6) { setPwMsg('❌ Password must be at least 6 characters'); return; }
    try {
      const token = localStorage.getItem('researchmind_token') || '';
      await axios.patch(`${API_URL}/auth/change-password`, { current_password: pwForm.current, new_password: pwForm.next }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPwMsg('✅ Password changed!');
      setTimeout(() => { setShowChangePassword(false); setPwForm({ current: '', next: '', confirm: '' }); setPwMsg(''); }, 1200);
    } catch (err) {
      setPwMsg('❌ ' + (err.response?.data?.detail || 'Failed'));
    }
  };

  const userInitials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : (user?.email ? user.email.split('@')[0].slice(0, 2).toUpperCase() : 'US');

  const userDisplayName = user?.username 
    ? user.username 
    : (user?.email ? user.email.split('@')[0] : 'User');

  return (
    <>
    <SidebarLayout
      navbar={
        <Navbar>
          <NavbarSpacer />
          <NavbarSection>
            <NavbarItem onClick={triggerFileInput} aria-label="Upload PDF" className="cursor-pointer">
              <PlusIcon className="size-5 text-zinc-400" />
            </NavbarItem>
            <Dropdown>
              <DropdownButton as={NavbarItem}>
                <Avatar initials={userInitials} square />
              </DropdownButton>
              <DropdownMenu className="min-w-64" anchor="bottom end">
                <DropdownItem href="/profile" onClick={(e) => { e.preventDefault(); setActiveTab('profile'); }}>
                  My profile
                </DropdownItem>
                <DropdownItem href="/settings" onClick={(e) => { e.preventDefault(); setActiveTab('settings'); }}>
                  Settings
                </DropdownItem>
                <DropdownDivider />
                <DropdownItem onClick={() => handleLogout()} className="text-red-400 font-semibold hover:text-red-300">
                  Sign out
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarSection>
        </Navbar>
      }
      sidebar={
        <Sidebar>
          {/* Header */}
          <SidebarHeader>
            <div className="flex items-center gap-3 px-2 py-1 select-none">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-850 shrink-0">
                <span className="text-xl">🧠</span>
              </div>
              <span className="font-bold text-base bg-gradient-to-r from-cyan-400 via-sky-350 to-purple-400 bg-clip-text text-transparent tracking-tight">
                ResearchMind AI
              </span>
            </div>
            
          </SidebarHeader>

          {/* Body */}
          <SidebarBody>
            {/* Top actions */}
            <div style={{ padding: '12px 12px 8px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* New Chat Button */}
              <button
                onClick={startNewChat}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #3a3a3a',
                  background: 'transparent',
                  color: '#e8eaed',
                  fontSize: '15px',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span>
                <span>New Chat</span>
              </button>

              {/* Search Input */}
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#9aa0a6',
                  fontSize: '14px',
                }}>🔍</span>
                <input
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 14px 9px 34px',
                    borderRadius: '10px',
                    border: '1px solid #3a3a3a',
                    background: '#2a2a2a',
                    color: '#e8eaed',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <SidebarSection>
              <SidebarItem onClick={triggerFileInput} className="cursor-pointer">
                <svg className="w-5 h-5 rotate-45 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                <SidebarLabel>{uploading ? `Uploading (${progress}%)…` : 'Upload PDF'}</SidebarLabel>
              </SidebarItem>
            </SidebarSection>

            <SidebarSpacer />

            {/* Main Navigation */}
            <SidebarSection>
              <SidebarItem onClick={() => setActiveTab('chats')} active={activeTab === 'chats'}>
                <SparklesIcon className="size-5" />
                <SidebarLabel>Chat</SidebarLabel>
              </SidebarItem>
              <SidebarItem onClick={() => setActiveTab('documents')} active={activeTab === 'documents'}>
                <Square2StackIcon className="size-5" />
                <SidebarLabel>My Documents</SidebarLabel>
              </SidebarItem>
              <SidebarItem onClick={() => setActiveTab('history')} active={activeTab === 'history'}>
                <HomeIcon className="size-5" />
                <SidebarLabel>History</SidebarLabel>
              </SidebarItem>
              <SidebarItem onClick={() => setActiveTab('settings')} active={activeTab === 'settings'}>
                <Cog6ToothIcon className="size-5" />
                <SidebarLabel>Settings</SidebarLabel>
              </SidebarItem>
            </SidebarSection>

            {/* Recent Chats Section */}
            <div style={{ marginTop: '20px', padding: '0 12px' }}>
              <p style={{
                fontSize: '12px',
                color: '#9aa0a6',
                fontWeight: '500',
                letterSpacing: '0.5px',
                marginBottom: '8px',
                paddingLeft: '4px',
              }}>RECENT CHATS</p>

              {sessions
                .filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .slice(0, 5)
                .map(chat => (
                  <div
                    key={chat.session_id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: chat.session_id === sessionId && activeTab === 'chats' ? '#2d2d2d' : 'transparent',
                      border: 'none',
                      color: '#e8eaed',
                      fontSize: '14px',
                      cursor: 'pointer',
                      marginBottom: '4px',
                      position: 'relative',
                    }}
                    className="group"
                    onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                    onMouseLeave={e => e.currentTarget.style.background = chat.session_id === sessionId && activeTab === 'chats' ? '#2d2d2d' : 'transparent'}
                  >
                    <button 
                      onClick={() => {
                        setActiveTab('chats');
                        loadChat(chat.id || chat.session_id);
                      }}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px', 
                        minWidth: 0, 
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        padding: 0,
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        fontSize: 'inherit'
                      }}
                    >
                      💬 <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{chat.title}</span>
                    </button>
                    <span className="group-hover:hidden" style={{ fontSize: '11px', color: '#9aa0a6', flexShrink: 0 }}>
                      {formatShortDate(chat.last_active)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSession(chat.session_id, e);
                      }}
                      className="hidden group-hover:flex items-center justify-center rounded hover:bg-zinc-800 hover:text-red-400"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#9aa0a6',
                        cursor: 'pointer',
                        padding: '2px',
                        marginLeft: '8px',
                        flexShrink: 0,
                      }}
                      title="Delete conversation"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              {sessions.length === 0 && (
                <div style={{ fontSize: '11px', color: '#9aa0a6', padding: '10px 14px', textAlign: 'center' }}>
                  No recent chats
                </div>
              )}
            </div>

            {/* Help & Feedback */}
            <div style={{ marginTop: '20px', padding: '0 12px', borderTop: '1px solid #2a2a2a', paddingTop: '16px' }}>
              <button 
                onClick={() => setActiveTab('help')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '10px 14px', borderRadius: '10px',
                  background: activeTab === 'help' ? '#2d2d2d' : 'transparent', 
                  border: 'none', color: '#e8eaed',
                  fontSize: '15px', cursor: 'pointer', marginBottom: '4px',
                }}
                onMouseEnter={e => { if (activeTab !== 'help') e.currentTarget.style.background = '#2a2a2a'; }}
                onMouseLeave={e => { e.currentTarget.style.background = activeTab === 'help' ? '#2d2d2d' : 'transparent'; }}
              >❓ Help</button>
              <button 
                onClick={() => setActiveTab('feedback')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '10px 14px', borderRadius: '10px',
                  background: activeTab === 'feedback' ? '#2d2d2d' : 'transparent', 
                  border: 'none', color: '#e8eaed',
                  fontSize: '15px', cursor: 'pointer',
                }}
                onMouseEnter={e => { if (activeTab !== 'feedback') e.currentTarget.style.background = '#2a2a2a'; }}
                onMouseLeave={e => { e.currentTarget.style.background = activeTab === 'feedback' ? '#2d2d2d' : 'transparent'; }}
              >📢 Feedback</button>
            </div>
          </SidebarBody>

          {/* ── Web Search Usage Pill ── */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid #2a2a2a' }}>
            <div style={{ marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#9aa0a6' }}>🔍 Web searches this week</span>
              <span style={{
                fontSize: '11px', fontWeight: '600',
                color: searchUsage.remaining <= 5 ? '#ef4444' : searchUsage.remaining <= 10 ? '#f59e0b' : '#22c55e',
              }}>
                {searchUsage.remaining}/{searchUsage.limit} left
              </span>
            </div>
            {/* Progress bar */}
            <div style={{ height: '4px', borderRadius: '999px', background: '#2a2a2a', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                borderRadius: '999px',
                width: `${(searchUsage.search_count / searchUsage.limit) * 100}%`,
                background: searchUsage.remaining <= 5 ? '#ef4444' : searchUsage.remaining <= 10 ? '#f59e0b' : '#4f46e5',
                transition: 'width 0.4s ease',
              }} />
            </div>
            {searchUsage.reset_date && (
              <p style={{ fontSize: '10px', color: '#6b7280', marginTop: '4px' }}>
                Resets {searchUsage.reset_date}
              </p>
            )}
          </div>

          {/* Footer */}
          <SidebarFooter>
            <div style={{ padding: '12px', borderTop: '1px solid #2a2a2a' }}>
              <div style={{ position: 'relative' }}>

                {/* Profile trigger button */}
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#e8eaed',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Avatar */}
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#4f46e5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'white',
                    flexShrink: 0,
                  }}>
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  {/* Name & email */}
                  <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                    <div style={{ fontSize: '14px', fontWeight: '500', color: '#e8eaed', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {userDisplayName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9aa0a6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user?.email}
                    </div>
                  </div>
                  {/* Chevron */}
                  <span style={{ marginLeft: 'auto', color: '#9aa0a6', fontSize: '12px' }}>▲</span>
                </button>

                {/* Dropdown menu */}
                {showProfileMenu && (
                  <div style={{
                    position: 'absolute',
                    bottom: '60px',
                    left: '12px',
                    right: '12px',
                    background: '#2a2a2a',
                    borderRadius: '12px',
                    border: '1px solid #3a3a3a',
                    overflow: 'hidden',
                    boxShadow: '0 -4px 20px rgba(0,0,0,0.4)',
                    zIndex: 50,
                  }}>
                    {[
                      { icon: '👤', label: 'My Profile', action: () => { setActiveTab('profile'); setShowProfileMenu(false); } },
                      { icon: '⚙️', label: 'Settings', action: () => { setActiveTab('settings'); setShowProfileMenu(false); } },
                    ].map(item => (
                      <button key={item.label} onClick={item.action} style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        width: '100%', padding: '12px 16px',
                        background: 'transparent', border: 'none',
                        color: '#e8eaed', fontSize: '14px', cursor: 'pointer',
                        textAlign: 'left',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#3a3a3a'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        {item.icon} {item.label}
                      </button>
                    ))}

                    {/* Divider */}
                    <div style={{ height: '1px', background: '#3a3a3a', margin: '4px 0' }} />

                    {/* Sign out */}
                    <button onClick={handleLogout} style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      width: '100%', padding: '12px 16px',
                      background: 'transparent', border: 'none',
                      color: '#ef4444', fontSize: '14px', cursor: 'pointer',
                      textAlign: 'left',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#3a3a3a'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      🚪 Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
      }
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf"
        className="hidden"
      />

      {/* Conditionally render Tab views */}
      {activeTab === 'chats' && (
        <div className="flex-1 h-full flex flex-col overflow-hidden relative">
          {messages.length === 0 && !isQuerying ? (
            /* Centered Welcome / New Chat Screen (Copilot-style) */
            <div className="flex-1 w-full h-full flex flex-col items-center px-6 sm:px-8 animate-fade-in">
              {/* Top spacer to push content down slightly (GPT style) */}
              <div className="flex-1 max-h-[18vh] sm:max-h-[22vh]"></div>

              {/* Welcome Title */}
              <div className="text-center space-y-3">
                <span className="text-5xl select-none">🧠</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mt-2">
                  Hi {userDisplayName}! What are we researching today?
                </h2>
                <p className="text-sm text-zinc-400 font-medium select-none">
                  Upload a document or ask anything to begin your research session
                </p>
              </div>

              {/* Centered Input Bar */}
              <div className="w-full max-w-[680px] mt-8">
                <ChatInput
                  onSend={handleSendMessage}
                  disabled={isQuerying}
                  onUploadComplete={handleUploadComplete}
                  isCentered={true}
                  value={inputValue}
                  onChange={setInputValue}
                />
              </div>

              {/* Suggestion Chips */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'center' }}>
                {[
                  { icon: '📄', label: 'Upload a document' },
                  { icon: '🔍', label: 'Search the web' },
                  { icon: '💡', label: 'Summarize a topic' }
                ].map((chip) => (
                  <button
                    key={chip.label}
                    onClick={() => handleChipClick(chip.label)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '999px',
                      border: '1px solid #3a3a3a',
                      background: 'transparent',
                      color: '#e8eaed',
                      fontSize: '14px',
                      fontWeight: '400',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <span>{chip.icon}</span>
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>

              {/* Bottom spacer to maintain offset (GPT style) */}
              <div className="flex-1"></div>
            </div>
          ) : (
            /* Normal Chat Screen */
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              height: '100vh',
              overflow: 'hidden',
            }}>
              <ChatWindow messages={messages} isLoading={isQuerying} onUploadComplete={handleUploadComplete} />

              {/* Fixed input bar at bottom */}
              <div style={{
                position: 'fixed',
                bottom: '0',
                left: '280px',  /* sidebar width */
                right: '0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '12px 24px 20px',
                background: 'linear-gradient(transparent, #131314 40%)',
                zIndex: 100,
              }}>
                <div style={{ width: '100%', maxWidth: '680px' }}>
                  <ChatInput
                    onSend={handleSendMessage}
                    disabled={isQuerying}
                    onUploadComplete={handleUploadComplete}
                    isCentered={true}
                    value={inputValue}
                    onChange={setInputValue}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div style={{ padding: '32px 40px', maxWidth: '860px', margin: '0 auto', width: '100%', overflowY: 'auto' }}>

          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#e8eaed', marginBottom: '6px' }}>
              📁 My Documents
            </h1>
            <p style={{ fontSize: '14px', color: '#9aa0a6' }}>
              All your uploaded PDF files in one place
            </p>
          </div>

          {/* Upload button */}
          <button
            onClick={triggerFileInput}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 20px', marginBottom: '24px',
              borderRadius: '10px', border: '1px solid #4f46e5',
              background: '#4f46e5', color: 'white',
              fontSize: '14px', fontWeight: '500', cursor: 'pointer',
            }}
          >
            + Upload New PDF
          </button>

          {/* Documents list */}
          {documents.map(doc => (
            <div key={doc.id || doc._id}
              style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px', marginBottom: '12px',
                borderRadius: '12px', border: '1px solid #2a2a2a',
                background: '#1e1e1e', transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.border = '1px solid #4f46e5';
                e.currentTarget.style.background = '#252525';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.border = '1px solid #2a2a2a';
                e.currentTarget.style.background = '#1e1e1e';
              }}
            >
              {/* Left side */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* PDF icon */}
                <div style={{
                  width: '44px', height: '44px', borderRadius: '10px',
                  background: '#3b1f1f', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', flexShrink: 0,
                }}>📄</div>

                {/* Info */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <p style={{ fontSize: '15px', fontWeight: '500', color: '#e8eaed' }}>
                      {doc.filename}
                    </p>
                    <span style={{
                      width: '8px', height: '8px', borderRadius: '50%',
                      background: '#22c55e', display: 'inline-block',
                    }} />
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#9aa0a6' }}>📦 {doc.chunks} chunks</span>
                    <span style={{ fontSize: '12px', color: '#9aa0a6' }}>📃 {doc.pages} pages</span>
                    <span style={{ fontSize: '12px', color: '#9aa0a6' }}>
                      🕐 {new Date(doc.uploaded_at || doc.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right side */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => handleQueryDoc(doc.id || doc._id)}
                  style={{
                    padding: '6px 14px', borderRadius: '8px',
                    border: '1px solid #3a3a3a', background: 'transparent',
                    color: '#e8eaed', fontSize: '13px', cursor: 'pointer',
                  }}
                >
                  Ask Questions
                </button>
                <button
                  onClick={() => deleteDocument(doc.id || doc._id)}
                  style={{
                    padding: '6px 10px', borderRadius: '8px',
                    border: '1px solid #3a3a3a', background: 'transparent',
                    color: '#ef4444', fontSize: '13px', cursor: 'pointer',
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}

          {/* Empty state */}
          {!docsLoading && documents.length === 0 && (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#9aa0a6' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
              <p style={{ fontSize: '16px', marginBottom: '8px' }}>No documents uploaded yet</p>
              <p style={{ fontSize: '14px' }}>Upload a PDF to start researching</p>
            </div>
          )}

          {docsLoading && (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#9aa0a6' }}>
              <p style={{ fontSize: '14px' }}>Loading documents…</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div style={{ padding: '32px 40px', maxWidth: '860px', margin: '0 auto', width: '100%', overflowY: 'auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#e8eaed', marginBottom: '6px' }}>
              🕐 Conversation History
            </h1>
            <p style={{ fontSize: '14px', color: '#9aa0a6' }}>
              All your past research sessions in one place
            </p>
          </div>

          {/* Chat list */}
          {sessions.map(s => (
            <div key={s.session_id}
              onClick={() => {
                setActiveTab('chats');
                loadChat(s.id || s.session_id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                marginBottom: '12px',
                borderRadius: '12px',
                border: '1px solid #2a2a2a',
                background: '#1e1e1e',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.border = '1px solid #4f46e5'
                e.currentTarget.style.background = '#252525'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.border = '1px solid #2a2a2a'
                e.currentTarget.style.background = '#1e1e1e'
              }}
            >
              {/* Left side */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* Icon */}
                <div style={{
                  width: '44px', height: '44px', borderRadius: '10px',
                  background: '#2d2b55', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '20px',
                  flexShrink: 0,
                }}>💬</div>

                {/* Text */}
                <div>
                  <p style={{ fontSize: '15px', fontWeight: '500', color: '#e8eaed', marginBottom: '4px' }}>
                    {s.title}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#9aa0a6' }}>
                      🕐 {new Date(s.last_active).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span style={{ fontSize: '12px', color: '#9aa0a6' }}>
                      {s.messageCount || 0} messages
                    </span>
                  </div>
                </div>
              </div>

              {/* Right side */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    setActiveTab('chats');
                    loadChat(s.id || s.session_id);
                  }}
                  style={{
                    padding: '6px 14px', borderRadius: '8px',
                    border: '1px solid #3a3a3a', background: 'transparent',
                    color: '#e8eaed', fontSize: '13px', cursor: 'pointer',
                  }}
                >Open</button>
                <button
                  onClick={e => handleDeleteSession(s.session_id, e)}
                  style={{
                    padding: '6px 10px', borderRadius: '8px',
                    border: '1px solid #3a3a3a', background: 'transparent',
                    color: '#ef4444', fontSize: '13px', cursor: 'pointer',
                  }}
                >🗑️</button>
              </div>
            </div>
          ))}

          {/* Empty state */}
          {sessions.length === 0 && (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#9aa0a6' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
              <p style={{ fontSize: '16px', marginBottom: '8px' }}>No conversations yet</p>
              <p style={{ fontSize: '14px' }}>Start a new chat to see your history here</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={{ padding: '32px 40px', maxWidth: '860px', margin: '0 auto', width: '100%', overflowY: 'auto' }}>

          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#e8eaed', marginBottom: '6px' }}>
              ⚙️ Settings
            </h1>
            <p style={{ fontSize: '14px', color: '#9aa0a6' }}>
              Manage your account and preferences
            </p>
          </div>

          {/* Section 1 - User Profile */}
          <div style={{ marginBottom: '24px', padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#e8eaed', marginBottom: '20px' }}>👤 User Profile</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
              <div style={{
                width: '60px', height: '60px', borderRadius: '50%',
                background: '#4f46e5', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '24px', fontWeight: '600', color: 'white',
              }}>
                {user?.username ? user.username.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: '16px', fontWeight: '500', color: '#e8eaed' }}>{user?.username || user?.email?.split('@')[0]}</p>
                <p style={{ fontSize: '13px', color: '#9aa0a6' }}>{user?.email}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => { setEditUsername(user?.username || ''); setShowEditProfile(true); }}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #3a3a3a', background: 'transparent', color: '#e8eaed', fontSize: '13px', cursor: 'pointer' }}>
                ✏️ Edit Profile
              </button>
              <button
                onClick={() => setShowChangePassword(true)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #3a3a3a', background: 'transparent', color: '#e8eaed', fontSize: '13px', cursor: 'pointer' }}>
                🔑 Change Password
              </button>
            </div>
          </div>

          {/* Section 3 - Preferences */}
          <div style={{ marginBottom: '24px', padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#e8eaed', marginBottom: '20px' }}>🎨 Preferences</h2>
            {[
              { label: 'Show Agent Thinking Process', key: 'showAgentThinking' },
              { label: 'Show Confidence Score', key: 'showConfidence' },
              { label: 'Show Source Citations', key: 'showSources' },
              { label: 'Auto-scroll to latest message', key: 'autoScroll' },
            ].map(pref => (
              <div key={pref.key} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '1px solid #2a2a2a',
              }}>
                <span style={{ fontSize: '14px', color: '#e8eaed' }}>{pref.label}</span>
                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={preferences[pref.key]}
                    style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }}
                    onChange={e => handlePreferenceChange(pref.key, e.target.checked)}
                  />
                  <span style={{
                    position: 'absolute', inset: 0,
                    background: preferences[pref.key] ? '#4f46e5' : '#3a3a3a',
                    borderRadius: '999px', transition: '0.3s',
                  }} />
                  <span style={{
                    position: 'absolute',
                    top: '3px',
                    left: preferences[pref.key] ? '23px' : '3px',
                    width: '18px', height: '18px',
                    background: 'white', borderRadius: '50%',
                    transition: '0.3s',
                  }} />
                </label>
              </div>
            ))}
          </div>

          {/* Section 4 - Danger Zone */}
          <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid #3b1f1f', background: '#1e1e1e' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#ef4444', marginBottom: '20px' }}>⚠️ Danger Zone</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#e8eaed', marginBottom: '4px' }}>Clear All Documents</p>
                <p style={{ fontSize: '12px', color: '#9aa0a6' }}>Delete all uploaded PDFs and their embeddings</p>
              </div>
              <button
                onClick={handleClearDocuments}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #ef4444', background: 'transparent', color: '#ef4444', fontSize: '13px', cursor: 'pointer' }}
              >
                Clear Documents
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#e8eaed', marginBottom: '4px' }}>Delete Account</p>
                <p style={{ fontSize: '12px', color: '#9aa0a6' }}>Permanently delete your account and all data</p>
              </div>
              <button
                onClick={() => window.confirm('Are you sure? This is permanent and cannot be undone.') && handleLogout()}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #ef4444', background: '#ef4444', color: 'white', fontSize: '13px', cursor: 'pointer' }}
              >
                Delete Account
              </button>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'help' && (
        <div style={{ padding: '32px 40px', maxWidth: '860px', margin: '0 auto', width: '100%', height: '100%', overflowY: 'auto' }}>

          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#e8eaed', marginBottom: '6px' }}>
              ❓ Help & Documentation
            </h1>
            <p style={{ fontSize: '14px', color: '#9aa0a6' }}>
              Everything you need to get started with ResearchMind AI
            </p>
          </div>

          {/* Quick Start Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
            {[
              { icon: '📄', title: 'Upload PDF', desc: 'Click + or drag & drop a PDF into the chat area' },
              { icon: '💬', title: 'Ask Questions', desc: 'Type or speak your question in the input bar' },
              { icon: '🌐', title: 'Web Search', desc: 'Agent auto-searches web when docs lack the answer' },
            ].map(card => (
              <div key={card.title} style={{
                padding: '20px', borderRadius: '12px',
                border: '1px solid #2a2a2a', background: '#1e1e1e',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>{card.icon}</div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#e8eaed', marginBottom: '8px' }}>{card.title}</p>
                <p style={{ fontSize: '13px', color: '#9aa0a6', lineHeight: '1.5' }}>{card.desc}</p>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#e8eaed', marginBottom: '16px' }}>
              🙋 Frequently Asked Questions
            </h2>
            {[
              {
                q: 'What does the confidence score mean?',
                a: 'The confidence score shows how well the answer matches your question. Green means high confidence, yellow means moderate, and red means the answer may need verification.'
              },
              {
                q: 'When does the agent use web search?',
                a: 'When your uploaded documents don\'t have enough information to answer your question, ResearchMind automatically searches the web to find the best answer for you.'
              },
              {
                q: 'How do I upload a document?',
                a: 'Click the + button in the input bar or use Upload PDF from the sidebar. PDF files up to 50MB are supported.'
              },
              {
                q: 'Is my data secure?',
                a: 'Yes — your documents and account are fully protected. Only you can access your uploaded files and chat history.'
              },
              {
                q: 'Can I upload multiple PDFs?',
                a: 'Yes! Upload as many PDFs as you need and ResearchMind will search across all of them to find the best answer.'
              },
              {
                q: 'What is the Agent Thinking Process?',
                a: 'It shows how ResearchMind found your answer — whether it came from your documents, a web search, or general knowledge.'
              },
            ].map((faq, i) => (
              <div key={i} style={{
                padding: '18px 24px', marginBottom: '10px',
                borderRadius: '12px', border: '1px solid #2a2a2a',
                background: '#1e1e1e',
              }}>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#e8eaed', marginBottom: '8px' }}>
                  Q: {faq.q}
                </p>
                <p style={{ fontSize: '13px', color: '#9aa0a6', lineHeight: '1.6' }}>
                  A: {faq.a}
                </p>
              </div>
            ))}
          </div>

          {/* Feedback Card */}
          <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e', textAlign: 'center' }}>
            <p style={{ fontSize: '16px', color: '#e8eaed', marginBottom: '8px' }}>Still need help?</p>
            <p style={{ fontSize: '14px', color: '#9aa0a6', marginBottom: '16px' }}>Send us your feedback and we'll get back to you</p>
            <button onClick={() => setActiveTab('feedback')} style={{ padding: '10px 24px', borderRadius: '8px', background: '#4f46e5', border: 'none', color: 'white', fontSize: '14px', cursor: 'pointer' }}>
              📢 Send Feedback
            </button>
          </div>

        </div>
      )}

      {activeTab === 'feedback' && (
        <div style={{ padding: '32px 40px', maxWidth: '860px', margin: '0 auto', width: '100%', height: '100%', overflowY: 'auto' }}>

          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#e8eaed', marginBottom: '6px' }}>
              📢 Send Feedback
            </h1>
            <p style={{ fontSize: '14px', color: '#9aa0a6' }}>
              Help us improve ResearchMind AI
            </p>
          </div>

          {/* Rating Section */}
          <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e', marginBottom: '16px' }}>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#e8eaed', marginBottom: '16px' }}>How would you rate your experience?</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              {['😞 Poor', '😐 Okay', '🙂 Good', '😊 Great', '🤩 Amazing'].map((label, i) => (
                <button key={i}
                  onClick={() => setRating(i + 1)}
                  style={{
                    flex: 1, padding: '12px 8px', borderRadius: '10px',
                    border: rating === i + 1 ? '2px solid #4f46e5' : '1px solid #2a2a2a',
                    background: rating === i + 1 ? '#2d2b55' : 'transparent',
                    color: '#e8eaed', fontSize: '13px', cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e', marginBottom: '16px' }}>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#e8eaed', marginBottom: '16px' }}>What is your feedback about?</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['🤖 AI Answers', '🎨 UI Design', '⚡ Performance', '🐛 Bug Report', '💡 Feature Request', '📄 Document Upload'].map(cat => (
                <button key={cat}
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '8px 16px', borderRadius: '999px',
                    border: category === cat ? '2px solid #4f46e5' : '1px solid #2a2a2a',
                    background: category === cat ? '#2d2b55' : 'transparent',
                    color: '#e8eaed', fontSize: '13px', cursor: 'pointer',
                  }}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid #2a2a2a', background: '#1e1e1e', marginBottom: '16px' }}>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#e8eaed', marginBottom: '16px' }}>Tell us more</p>
            <textarea
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              placeholder='Write your feedback here...'
              rows={5}
              style={{
                width: '100%', padding: '14px', borderRadius: '10px',
                border: '1px solid #3a3a3a', background: '#2a2a2a',
                color: '#e8eaed', fontSize: '14px', resize: 'vertical',
                outline: 'none', boxSizing: 'border-box', lineHeight: '1.6',
              }}
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmitFeedback}
            style={{
              width: '100%', padding: '14px', borderRadius: '10px',
              background: '#4f46e5', border: 'none', color: 'white',
              fontSize: '15px', fontWeight: '600', cursor: 'pointer',
            }}>
            Submit Feedback
          </button>

        </div>
      )}

      {activeTab === 'profile' && (
        <div className="flex-grow flex flex-col p-6 overflow-y-auto max-w-4xl mx-auto w-full space-y-6 animate-fade-in text-zinc-200">
          <div>
            <h2 className="text-xl font-bold text-zinc-100 tracking-tight">User Profile</h2>
            <p className="text-xs text-zinc-455 mt-1">View your profile details.</p>
          </div>
          <div className="glass rounded-2xl p-6 border border-zinc-800/60 space-y-4 shadow-xl text-xs">
            <p className="text-zinc-400">User Email: <span className="font-mono text-zinc-200">{user?.email}</span></p>
          </div>
        </div>
      )}
    </SidebarLayout>

      {/* --- Edit Profile Modal --- */}
      {showEditProfile && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}
          onClick={() => setShowEditProfile(false)}>
          <div style={{ background: '#1e1e1e', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '32px', width: '400px', maxWidth: '90vw' }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#e8eaed', marginBottom: '24px' }}>✏️ Edit Profile</h2>
            <label style={{ display: 'block', fontSize: '13px', color: '#9aa0a6', marginBottom: '8px' }}>Display Name</label>
            <input
              value={editUsername}
              onChange={e => setEditUsername(e.target.value)}
              placeholder="Enter your name"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid #3a3a3a', background: '#131314',
                color: '#e8eaed', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
              }}
            />
            {profileMsg && <p style={{ fontSize: '13px', color: profileMsg.startsWith('✅') ? '#22c55e' : '#ef4444', marginTop: '10px' }}>{profileMsg}</p>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowEditProfile(false)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #3a3a3a', background: 'transparent', color: '#9aa0a6', fontSize: '13px', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleSaveUsername}
                style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Change Password Modal --- */}
      {showChangePassword && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}
          onClick={() => setShowChangePassword(false)}>
          <div style={{ background: '#1e1e1e', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '32px', width: '420px', maxWidth: '90vw' }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#e8eaed', marginBottom: '24px' }}>🔑 Change Password</h2>
            {[{ label: 'Current Password', key: 'current' }, { label: 'New Password', key: 'next' }, { label: 'Confirm New Password', key: 'confirm' }].map(f => (
              <div key={f.key} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#9aa0a6', marginBottom: '8px' }}>{f.label}</label>
                <input
                  type="password"
                  value={pwForm[f.key]}
                  onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1px solid #3a3a3a', background: '#131314',
                    color: '#e8eaed', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
            ))}
            {pwMsg && <p style={{ fontSize: '13px', color: pwMsg.startsWith('✅') ? '#22c55e' : '#ef4444', marginTop: '4px' }}>{pwMsg}</p>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button onClick={() => { setShowChangePassword(false); setPwMsg(''); setPwForm({ current: '', next: '', confirm: '' }); }}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #3a3a3a', background: 'transparent', color: '#9aa0a6', fontSize: '13px', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleChangePassword}
                style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
