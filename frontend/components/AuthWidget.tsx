import { useAuth } from './AuthContext';

const roleOptions = [
  { value: 'Recruiter', label: 'Recruiter' },
  { value: 'PlacementOfficer', label: 'Placement Officer' },
  { value: 'Student', label: 'Student' }
];

export default function AuthWidget() {
  const { role, userId, setRole, setUserId } = useAuth();

  return (
    <div className="auth-widget">
      <div className="auth-label">
        <span>Current role</span>
        <strong>{role}</strong>
      </div>
      <div className="auth-controls">
        <label>
          Role
          <select value={role} onChange={(event) => setRole(event.target.value as typeof role)}>
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          User ID
          <input value={userId} onChange={(event) => setUserId(event.target.value)} />
        </label>
      </div>
    </div>
  );
}
