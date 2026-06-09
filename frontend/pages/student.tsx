import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../components/AuthContext';

type MatchResult = {
  studentId: string;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: string;
};

type StudentMatch = {
  posting: {
    id: string;
    title: string;
    description: string;
    requiredSkills: string[];
    status: string;
  };
  match: MatchResult;
};

export default function StudentPage() {
  const { role, userId } = useAuth();
  const [matches, setMatches] = useState<StudentMatch[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchMatches();
  }, [role, userId]);

  async function fetchMatches() {
    try {
      setMessage('');
      const response = await fetch('/api/student/postings', {
        headers: { 'x-user-role': role, 'x-user-id': userId }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load student matches');
      setMatches(data);
    } catch (error: any) {
      setMessage(error.message);
      setMatches([]);
    }
  }

  return (
    <Layout>
      <section className="page-panel">
        <h2>Student Skill Matching</h2>
        <p>View only distributed job postings and see your fit score with recommendations.</p>
        <div className="info-row">
          <p>
            Logged in as <strong>{role}</strong> with user id <strong>{userId}</strong>.
          </p>
          <button className="button primary" onClick={fetchMatches}>
            Refresh Matches
          </button>
        </div>

        {message && <div className="toast">{message}</div>}
      </section>

      {matches.length === 0 ? (
        <section className="empty-state">
          <h3>No distributed postings available yet.</h3>
          <p>Ask the placement officer to approve and distribute matches once the posting is ready.</p>
        </section>
      ) : (
        <section className="grid-list">
          {matches.map((item) => (
            <article key={item.posting.id} className="card highlight-card">
              <div className="card-header">
                <h3>{item.posting.title}</h3>
                <span className="status-pill">{item.match.matchPercentage}% match</span>
              </div>
              <p>{item.posting.description}</p>
              <p>
                <strong>Skills required:</strong> {item.posting.requiredSkills.join(', ')}
              </p>
              <div className="match-grid">
                <div>
                  <strong>Matched</strong>
                  <p>{item.match.matchedSkills.join(', ') || 'None yet'}</p>
                </div>
                <div>
                  <strong>Missing</strong>
                  <p>{item.match.missingSkills.join(', ') || 'None'}</p>
                </div>
              </div>
              <p className="recommendation">{item.match.recommendation}</p>
            </article>
          ))}
        </section>
      )}
    </Layout>
  );
}
