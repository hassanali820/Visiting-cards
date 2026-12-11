import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import Notice from '../components/Notice';
import api, { errorMessage, fieldErrors } from '../services/api';

function toForm(employee) {
  return {
    fullName: employee.fullName || '',
    designation: employee.designation || '',
    department: employee.department || '',
    email: employee.email || '',
    phone: employee.phone || '',
    whatsapp: employee.whatsapp || '',
    linkedinUrl: employee.linkedinUrl || '',
    website: employee.website || '',
    officeAddress: employee.officeAddress || '',
    additionalContact: employee.additionalContact || '',
    slug: employee.slug || '',
  };
}

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    document.title = 'Edit employee — Averox';
    let active = true;
    api
      .get(`/employees/${id}`)
      .then((response) => {
        if (active) setEmployee(response.data.data);
      })
      .catch((error) => {
        if (active) setLoadError(errorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(formData) {
    setPending(true);
    setServerError('');
    setServerErrors({});
    try {
      const response = await api.put(`/employees/${id}`, formData);
      navigate(`/employees/${id}`, { state: { notice: response.data.message } });
    } catch (error) {
      setServerError(errorMessage(error));
      setServerErrors(fieldErrors(error));
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this employee permanently? The public link and QR code will stop working.')) {
      return;
    }
    setPending(true);
    try {
      await api.delete(`/employees/${id}`);
      navigate('/employees', { state: { notice: 'Employee deleted' } });
    } catch (error) {
      setServerError(errorMessage(error));
      setPending(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Edit employee</h1>
          <p>Profile details can change without changing the public link.</p>
        </div>
      </header>
      <Notice type="error">{loadError}</Notice>
      {!employee && !loadError && <p className="muted">Loading employee…</p>}
      {employee && (
        <>
          <EmployeeForm
            key={employee.updatedAt}
            initialValues={toForm(employee)}
            showSlug
            originalSlug={employee.slug}
            currentPhotoUrl={employee.profilePhotoUrl || ''}
            submitLabel="Save changes"
            pending={pending}
            serverError={serverError}
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/employees/${id}`)}
          />
          <div className="danger-zone">
            <h2>Delete employee</h2>
            <p>This removes the profile. Prefer deactivation if the person may return.</p>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={pending}>
              Delete employee
            </button>
          </div>
        </>
      )}
    </section>
  );
}
