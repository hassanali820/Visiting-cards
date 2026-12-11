import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Notice from '../components/Notice';
import StatusBadge from '../components/StatusBadge';
import api, { errorMessage } from '../services/api';

export default function Employees() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(params.get('search') || '');
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [busyId, setBusyId] = useState('');

  const search = params.get('search') || '';
  const status = params.get('status') || 'ALL';
  const page = Number(params.get('page') || 1);

  useEffect(() => {
    document.title = 'Employees — Averox';
  }, []);

  useEffect(() => {
    setDraft(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/employees', { params: { search, status, page, limit: 10 } })
      .then((response) => {
        if (!active) return;
        setRows(response.data.data.employees);
        setPagination(response.data.data.pagination);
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
  }, [search, status, page]);

  function apply(next) {
    const query = {};
    if (next.search) query.search = next.search;
    if (next.status && next.status !== 'ALL') query.status = next.status;
    if (next.page > 1) query.page = String(next.page);
    setParams(query);
  }

  async function toggleStatus(employee) {
    const next = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const warning = next === 'INACTIVE'
      ? 'Deactivate this card? The public profile will hide contact details until you activate it again.'
      : 'Activate this card?';
    if (!window.confirm(warning)) return;

    setBusyId(employee.id);
    setError('');
    try {
      await api.patch(`/employees/${employee.id}/status`, { status: next });
      setRows((current) =>
        current.map((row) => (row.id === employee.id ? { ...row, status: next } : row))
      );
      setNotice(next === 'ACTIVE' ? 'Employee activated' : 'Employee deactivated');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Employees</h1>
          <p>Search, update, and export digital cards.</p>
        </div>
        <Link className="btn btn-primary" to="/employees/new">Add employee</Link>
      </header>
      <Notice type="success">{notice}</Notice>
      <Notice type="error">{error}</Notice>
      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          apply({ search: draft.trim(), status, page: 1 });
        }}
      >
        <label className="field toolbar-search">
          <span>Search</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Name or email"
          />
        </label>
        <label className="field">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => apply({ search: draft.trim(), status: event.target.value, page: 1 })}
          >
            <option value="ALL">All</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
        <button type="submit" className="btn btn-secondary">Search</button>
        {(search || status !== 'ALL') && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setDraft('');
              apply({ search: '', status: 'ALL', page: 1 });
            }}
          >
            Clear
          </button>
        )}
      </form>
      <section className="panel">
        {loading ? (
          <p className="muted">Loading employees…</p>
        ) : rows.length === 0 ? (
          <div className="empty">
            <p>{search || status !== 'ALL' ? 'No employees match this search.' : 'No employees yet.'}</p>
            {!search && status === 'ALL' && (
              <Link className="btn btn-primary" to="/employees/new">Add employee</Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Employee name</th>
                  <th scope="col">Designation</th>
                  <th scope="col">Department</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.fullName}</td>
                    <td>{employee.designation}</td>
                    <td>{employee.department}</td>
                    <td>{employee.email}</td>
                    <td>{employee.phone}</td>
                    <td><StatusBadge status={employee.status} /></td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/employees/${employee.id}`}>View profile</Link>
                        <Link to={`/employees/${employee.id}/edit`}>Edit</Link>
                        <a href={`/api/employees/${employee.id}/qr/download?format=png`} download={`${employee.slug}-qr.png`}>
                          Download QR
                        </a>
                        <a href={`/api/employees/${employee.id}/business-card`} download={`${employee.slug}-business-card.pdf`}>
                          Download PDF
                        </a>
                        <button type="button" onClick={() => toggleStatus(employee)} disabled={busyId === employee.id}>
                          {employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pagination.pages > 1 && (
          <div className="pager">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => apply({ search, status, page: page - 1 })}
            >
              Previous
            </button>
            <span>Page {pagination.page} of {pagination.pages}</span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page >= pagination.pages}
              onClick={() => apply({ search, status, page: page + 1 })}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </section>
  );
}
