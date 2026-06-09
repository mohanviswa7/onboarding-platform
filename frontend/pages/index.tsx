'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../components/AuthContext';

type FlowMode = 'quick' | 'preview' | 'invite';

const loginFlows: { mode: FlowMode; label: string; title: string; description: string; note: string; bgClass: string }[] = [
  {
    mode: 'quick',
    label: 'Flow 1',
    title: 'Role-based quick login',
    description: 'Choose a role and user ID, then jump directly into the workflow for your persona.',
    note: 'Perfect for interview demos where speed and clarity matter.',
    bgClass: 'bg-soft-blue'
  },
  {
    mode: 'preview',
    label: 'Flow 2',
    title: 'Smart role preview',
    description: 'Preview each persona before committing, so stakeholders can explore the app from every angle.',
    note: 'Demonstrates product thinking and stakeholder-centric UI planning.',
    bgClass: 'bg-soft-purple'
  },
  {
    mode: 'invite',
    label: 'Flow 3',
    title: 'Magic invite login',
    description: 'Simulate a one-click invite login experience for a polished demo path.',
    note: 'Shows interviewers that the app can support modern onboarding patterns.',
    bgClass: 'bg-soft-green'
  }
];

export default function Home() {
  const router = useRouter();
  const { setRole, setUserId } = useAuth();
  const [role, setRoleSelection] = useState('Recruiter');
  const [userId, setLocalUserId] = useState('recruiter-1');
  const [selectedFlow, setSelectedFlow] = useState<FlowMode>('quick');
  const [inviteToken, setInviteToken] = useState('');

  const activeFlow = loginFlows.find((flow) => flow.mode === selectedFlow)!;

  function handleLogin() {
    const normalizedUserId = selectedFlow === 'invite' ? `invite-${inviteToken.trim() || 'demo'}` : userId.trim() || 'demo-user';
    setRole(role as 'Recruiter' | 'PlacementOfficer' | 'Student');
    setUserId(normalizedUserId);

    if (role === 'Student') {
      router.push('/student');
    } else {
      router.push('/postings');
    }
  }

  return (
    <Layout>
      <section className="hero-card login-hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Login + workflow</span>
          <h2>Instant onboarding with role-aware navigation</h2>
          <p>
            Choose your persona, select the best login flow, and enter the platform with a focused workflow that matches your role.
          </p>
          <div className="hero-highlights">
            <div className="highlight-pill">Role-specific routing</div>
            <div className="highlight-pill">Interview-ready flows</div>
            <div className="highlight-pill">Fast, polished onboarding</div>
          </div>
          <div className="flow-steps-summary">
            <article className="mini-card">
              <h4>1. Pick a flow</h4>
              <p>Select Quick, Preview, or Invite login to show different onboarding patterns.</p>
            </article>
            <article className="mini-card">
              <h4>2. Choose a role</h4>
              <p>Recruiter, Placement Officer, or Student each lands in the right experience.</p>
            </article>
            <article className="mini-card">
              <h4>3. Enter credentials</h4>
              <p>Use a demo ID or invite token for a realistic login scenario.</p>
            </article>
          </div>
        </div>

        <div className="hero-login-card">
          <div className="login-panel-header hero-login-header">
            <div>
              <p className="eyebrow">Selected flow</p>
              <h3>{activeFlow.title}</h3>
            </div>
            <span className="login-badge">{activeFlow.label}</span>
          </div>

          <div className="login-panel login-panel-compact">
            <div className="login-fields">
              <label>
                Role
                <select value={role} onChange={(event) => setRoleSelection(event.target.value)}>
                  <option value="Recruiter">Recruiter</option>
                  <option value="PlacementOfficer">Placement Officer</option>
                  <option value="Student">Student</option>
                </select>
              </label>

              {selectedFlow !== 'invite' ? (
                <label>
                  User ID
                  <input value={userId} onChange={(event) => setLocalUserId(event.target.value)} placeholder="demo-user" />
                </label>
              ) : (
                <label>
                  Invite Token
                  <input value={inviteToken} onChange={(event) => setInviteToken(event.target.value)} placeholder="invite-1234" />
                </label>
              )}

              <div className="flow-summary selected-flow-summary">
                <p>{activeFlow.description}</p>
              </div>
            </div>

            <button className="button primary login-submit" onClick={handleLogin}>
              Continue as {role}
            </button>
          </div>
        </div>
      </section>

      <section className="login-flows">
        {loginFlows.map((flow) => (
          <article
            key={flow.mode}
            className={`login-flow-card ${flow.bgClass} ${selectedFlow === flow.mode ? 'selected' : ''}`}
            onClick={() => setSelectedFlow(flow.mode)}
          >
            <div className="flow-tag">{flow.label}</div>
            <h3>{flow.title}</h3>
            <p>{flow.description}</p>
            <p className="flow-note">{flow.note}</p>
          </article>
        ))}
      </section>
    </Layout>
  );
}
