'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/header';
import {
  User, Building2, Bell, Key, Save, Copy, Plus, Eye, EyeOff,
  Mail, Shield, Camera, Trash2, RefreshCw
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';

const settingsTabs = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'workspace', label: 'Workspace', icon: Building2 },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'api-keys', label: 'API Keys', icon: Key },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState('profile');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <Header title="Settings" />
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">Settings</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Tabs */}
          <div className="lg:w-56 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {settingsTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                  activeTab === tab.key
                    ? 'bg-indigo-500/10 text-indigo-400'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 max-w-2xl">
            {activeTab === 'profile' && (
              <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-foreground mb-6">Profile Settings</h2>

                {/* Avatar */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                    {getInitials(session?.user?.name || 'U')}
                  </div>
                  <div>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
                      <Camera className="w-4 h-4" /> Change Avatar
                    </button>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Max 2MB</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
                    <input
                      type="text"
                      defaultValue={session?.user?.name || ''}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                    <input
                      type="email"
                      defaultValue={session?.user?.email || ''}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Role</label>
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-indigo-400" />
                      <span className="text-sm text-foreground">Admin</span>
                    </div>
                  </div>
                </div>

                <button onClick={save} className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium">
                  <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Changes'}
                </button>
              </div>
            )}

            {activeTab === 'workspace' && (
              <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-foreground mb-6">Workspace Settings</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Workspace Name</label>
                    <input
                      type="text"
                      defaultValue="My Workspace"
                      className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Invite Members</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        placeholder="colleague@company.com"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder:text-muted-foreground"
                      />
                      <button className="px-4 py-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-sm font-medium hover:bg-indigo-500/20 transition-colors">
                        <Mail className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-3">Team Members</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/30 border border-border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                            {getInitials(session?.user?.name || 'U')}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{session?.user?.name || 'You'}</p>
                            <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Admin</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button onClick={save} className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium">
                  <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Changes'}
                </button>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-foreground mb-6">Notification Settings</h2>
                <div className="space-y-4">
                  {[
                    { label: 'Meeting processed', desc: 'When AI finishes analyzing a meeting', checked: true },
                    { label: 'Action item reminders', desc: 'Remind about pending action items', checked: true },
                    { label: 'Daily digest', desc: 'Summary of activity each morning', checked: false },
                    { label: 'Weekly report', desc: 'Weekly analytics report every Monday', checked: true },
                    { label: 'Shared meeting', desc: 'When someone shares a meeting with you', checked: true },
                  ].map((item, i) => (
                    <label key={i} className="flex items-center justify-between px-4 py-4 rounded-xl bg-muted/30 border border-border cursor-pointer hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 rounded accent-indigo-500" />
                    </label>
                  ))}
                </div>
                <button onClick={save} className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium">
                  <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Preferences'}
                </button>
              </div>
            )}

            {activeTab === 'api-keys' && (
              <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-foreground mb-2">API Keys</h2>
                <p className="text-sm text-muted-foreground mb-6">Generate keys for programmatic access to MeetMind AI</p>

                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-sm font-medium hover:bg-indigo-500/20 transition-colors mb-6">
                  <Plus className="w-4 h-4" /> Generate New Key
                </button>

                <div className="space-y-3">
                  <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/30 border border-border">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Default API Key</p>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-xs text-muted-foreground font-mono">
                          {showKey ? 'mmk_live_a1b2c3d4e5f6g7h8i9j0' : 'mmk_live_••••••••••••••••'}
                        </code>
                        <button onClick={() => setShowKey(!showKey)} className="text-muted-foreground hover:text-foreground">
                          {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => navigator.clipboard.writeText('mmk_live_a1b2c3d4e5f6g7h8i9j0')} className="text-muted-foreground hover:text-foreground">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <button className="p-2 text-muted-foreground hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
