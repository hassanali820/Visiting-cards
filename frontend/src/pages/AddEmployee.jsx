import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import api, { errorMessage, fieldErrors } from '../services/api';

export default function AddEmployee() {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  async function handleSubmit(formData) {
    setPending(true);
    setServerError('');
    setServerErrors({});
    try {
      const response = await api.post('/employees', formData);
      navigate(`/employees/${response.data.data.id}`, {
        state: { notice: response.data.message },
      });
    } catch (error) {
      setServerError(errorMessage(error));
      setServerErrors(fieldErrors(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Add employee</h1>
          <p>Save the profile, then download the QR code and printable card.</p>
        </div>
      </header>
      <EmployeeForm
        submitLabel="Save employee"
        pending={pending}
        serverError={serverError}
        serverErrors={serverErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/employees')}
      />
    </section>
  );
}
