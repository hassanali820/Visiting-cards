import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Notice from '../components/Notice';
import StatusBadge from '../components/StatusBadge';
import api, { errorMessage } from '../services/api';
import { formatDate } from '../utils/contact';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard — Averox';
    let active = true;
    api
      .get('/employees/summary')
      .then((response) => {
        if (active) setSummary(response.data.data);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Employee digital cards for Averox.</p>
        </div>
        <div className="header-actions">
          <Link className="btn btn-primary" to="/employees/new">Add employee</Link>
          <Link className="btn btn-secondary" to="/employees">View employees</Link>
        </div>
      </header>
      <Notice type="error">{error}</Notice>
      {loading && <p className="muted">Loading dashboard…</p>}
      {summary && (
        <>
          <div className="stat-grid">
            <Stat label="Total employees" value={summary.total} />
            <Stat label="Active employees" value={summary.active} />
            <Stat label="Inactive employees" value={summary.inactive} />
            <Stat label="Total generated cards" value={summary.cards} />
          </div>
          <section className="panel">
            <div className="panel-head">
              <h2>Recently added</h2>
              <Link to="/employees">View all</Link>
            </div>
            {summary.recent.length === 0 ? (
              <div className="empty">
                <p>No employees yet.</p>
                <Link className="btn btn-primary" to="/employees/new">Add the first employee</Link>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Employee</th>
                      <th scope="col">Designation</th>
                      <th scope="col">Department</th>
                      <th scope="col">Status</th>
                      <th scope="col">Added</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recent.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <Link to={`/employees/${employee.id}`}>{employee.fullName}</Link>
                        </td>
                        <td>{employee.designation}</td>
                        <td>{employee.department}</td>
                        <td><StatusBadge status={employee.status} /></td>
                        <td>{formatDate(employee.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}
