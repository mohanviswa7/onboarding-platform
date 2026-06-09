import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../components/AuthContext';

type PostingOverview = { totalPostings: number; postingsByStatus: Record<string, number> };
type SkillDemand = { skill: string; count: number }[];
type MatchingInsights = {
  averageMatchPercentage: number;
  studentsAbove80Percent: { studentId: string; name: string }[];
};
type DashboardSummary = {
  distributedPostings: number;
  pendingReviews: number;
  readyForDistribution: number;
  totalStudents: number;
  recommendedActions: string;
};

export default function AnalyticsPage() {
  const { role, userId } = useAuth();
  const [overview, setOverview] = useState<PostingOverview | null>(null);
  const [skillDemand, setSkillDemand] = useState<SkillDemand>([]);
  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAnalytics();
  }, [role, userId]);

  async function loadAnalytics() {
    try {
      setMessage('');
      const headers = { 'x-user-role': role, 'x-user-id': userId };
      const [overviewRes, demandRes, insightsRes, dashboardRes] = await Promise.all([
        fetch('/api/analytics/posting-overview', { headers }),
        fetch('/api/analytics/skill-demand', { headers }),
        fetch('/api/analytics/match-insights', { headers }),
        fetch('/api/analytics/dashboard', { headers })
      ]);
      const [overviewData, demandData, insightsData, dashboardData] = await Promise.all([
        overviewRes.json(),
        demandRes.json(),
        insightsRes.json(),
        dashboardRes.json()
      ]);
      if (!overviewRes.ok) throw new Error(overviewData.message || 'Overview failed');
      if (!demandRes.ok) throw new Error(demandData.message || 'Skill demand failed');
      if (!insightsRes.ok) throw new Error(insightsData.message || 'Insights failed');
      if (!dashboardRes.ok) throw new Error(dashboardData.message || 'Dashboard failed');

      setOverview(overviewData);
      setSkillDemand(demandData.topDemandedSkills);
      setInsights(insightsData);
      setDashboard(dashboardData);
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  return (
    <Layout>
      <section className="page-panel">
        <h2>Analytics & Reporting</h2>
        <p>Review placement readiness, skill demand, and student matching insights for operational decisions.</p>
        <div className="info-row">
          <p>
            Logged in as <strong>{role}</strong> with user id <strong>{userId}</strong>.
          </p>
          <button className="button primary" onClick={loadAnalytics}>
            Refresh Analytics
          </button>
        </div>
        {message && <div className="toast">{message}</div>}
      </section>

      <section className="analytics-grid">
        <div className="card mini-card">
          <h3>Posting Overview</h3>
          <p>
            <strong>Total Postings</strong>
          </p>
          <p>{overview?.totalPostings ?? '—'}</p>
          <pre>{overview ? JSON.stringify(overview.postingsByStatus, null, 2) : ''}</pre>
        </div>

        <div className="card mini-card">
          <h3>Top Skill Demand</h3>
          <ul>
            {skillDemand.length === 0 ? <li>Loading...</li> : skillDemand.map((item) => <li key={item.skill}>{item.skill} ({item.count})</li>)}
          </ul>
        </div>

        <div className="card mini-card">
          <h3>Matching Insights</h3>
          <p>
            <strong>Average Fit</strong>
          </p>
          <p>{insights?.averageMatchPercentage ?? '—'}%</p>
          <p>
            <strong>High-fit Students</strong>
          </p>
          <ul>
            {insights?.studentsAbove80Percent.map((student) => (
              <li key={student.studentId}>{student.name}</li>
            ))}
          </ul>
        </div>

        <div className="card mini-card">
          <h3>Placement Officer Dashboard</h3>
          <p>Distributed: {dashboard?.distributedPostings ?? '—'}</p>
          <p>Pending review: {dashboard?.pendingReviews ?? '—'}</p>
          <p>Ready to distribute: {dashboard?.readyForDistribution ?? '—'}</p>
          <p>Total students: {dashboard?.totalStudents ?? '—'}</p>
          <p>{dashboard?.recommendedActions}</p>
        </div>
      </section>
    </Layout>
  );
}
