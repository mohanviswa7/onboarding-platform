import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../components/AuthContext';

type Posting = {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  recruiterId: string;
  status: string;
  eligibleStudentIds: string[];
  distributedAt?: string;
};

export default function PostingsPage() {
  const { role, userId } = useAuth();
  const [postings, setPostings] = useState<Posting[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('React, TypeScript');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPostings();
  }, [role, userId]);

  async function fetchPostings() {
    try {
      const response = await fetch('/api/postings', {
        headers: { 'x-user-role': role, 'x-user-id': userId }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load postings');
      setPostings(data);
    } catch (error: any) {
      setMessage(error.message);
      setPostings([]);
    }
  }

  async function submitAction(id: string, action: string) {
    try {
      setMessage('');
      const response = await fetch(`/api/postings/${id}/${action}`, {
        method: 'PATCH',
        headers: { 'x-user-role': role, 'x-user-id': userId }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Action failed');
      setMessage(`${action} successful for posting ${data.title}`);
      fetchPostings();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  async function createPosting() {
    try {
      setMessage('');
      const response = await fetch('/api/postings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': role,
          'x-user-id': userId
        },
        body: JSON.stringify({
          title,
          description,
          requiredSkills: skills.split(',').map((skill) => skill.trim()),
          recruiterId: userId
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Create failed');
      setMessage(`Created posting ${data.title}`);
      setTitle('');
      setDescription('');
      setSkills('React, TypeScript');
      fetchPostings();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  return (
    <Layout>
      <section className="page-panel">
        <h2>Posting Governance</h2>
        {/* <p>Use this interface to manage the job posting workflow for recruiters and placement officers.</p> */}
        <div className="info-row">
          <p>
            Logged in as <strong>{role}</strong> with user id <strong>{userId}</strong>.
          </p>
        </div>

        {role === 'Recruiter' && (
          <div className="card form-card">
            <h3>Create a New Posting</h3>
            <label>Title</label>
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
            <label>Description</label>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
            <label>Required Skills (comma separated)</label>
            <input value={skills} onChange={(event) => setSkills(event.target.value)} />
            <button className="button primary" onClick={createPosting}>
              Create Posting
            </button>
          </div>
        )}

        {message && <div className="toast">{message}</div>}
      </section>

      <section className="grid-list">
        {postings.map((posting) => (
          <article key={posting.id} className="card">
            <div className="card-header">
              <div>
                <h3>{posting.title}</h3>
                <span className="status-pill">{posting.status}</span>
              </div>
            </div>
            <p>{posting.description}</p>
            <p>
              <strong>Skills:</strong> {posting.requiredSkills.join(', ')}
            </p>
            <p>
              <strong>Recruiter:</strong> {posting.recruiterId}
            </p>
            {posting.distributedAt && (
              <p>
                <strong>Distributed:</strong> {new Date(posting.distributedAt).toLocaleString()}
              </p>
            )}
            <div className="action-row">
              {posting.status === 'Draft' && role === 'Recruiter' && (
                <button className="button secondary" onClick={() => submitAction(posting.id, 'submit')}>
                  Submit to PO
                </button>
              )}
              {posting.status === 'SubmittedToPO' && role === 'PlacementOfficer' && (
                <>
                  <button className="button tertiary" onClick={() => submitAction(posting.id, 'approve')}>
                    Approve
                  </button>
                  <button className="button secondary" onClick={() => submitAction(posting.id, 'reject')}>
                    Reject
                  </button>
                </>
              )}
              {posting.status === 'POApproved' && role === 'PlacementOfficer' && (
                <button className="button primary" onClick={() => submitAction(posting.id, 'distribute')}>
                  Distribute
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </Layout>
  );
}
