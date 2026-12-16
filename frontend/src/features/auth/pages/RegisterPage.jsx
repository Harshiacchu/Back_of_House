import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../../hooks/useAuth.js';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import AuthShell from '../components/AuthShell.jsx';
import FormAlert from '../components/FormAlert.jsx';
import PasswordChecklist from '../components/PasswordChecklist.jsx';
import PasswordField from '../components/PasswordField.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import TextField from '../components/TextField.jsx';
import { passwordProblem } from '../passwordRules.js';
import './RegisterPage.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// The same rules (and wording) the server applies, checked first so an incomplete form is
// answered at once, without a round trip.
function checkFields({ displayName, email, password }) {
  const errors = {};
  if (!displayName.trim()) errors.displayName = 'Enter your name';
  if (!EMAIL.test(email.trim())) errors.email = 'Enter a valid email address';
  const problem = passwordProblem(password, email.trim());
  if (problem) errors.password = problem;
  return errors;
}

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const fields = {
      displayName: String(form.get('displayName')),
      email: String(form.get('email')),
      password: String(form.get('password')),
    };
    setError(null);
    const problems = checkFields(fields);
    setFieldErrors(problems);
    const firstProblem = Object.keys(problems)[0];
    if (firstProblem) {
      formEl.elements.namedItem(firstProblem)?.focus();
      return;
    }
    setBusy(true);
    try {
      const { email } = await register(fields);
      navigate(`/verify?email=${encodeURIComponent(email)}`);
    } catch (err) {
      if (err.details) setFieldErrors(err.details);
      else setError(err.message);
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your account."
      subtitle="Keep a visit log, save your spots and run group picks."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      {error && <FormAlert>{error}</FormAlert>}
      <form className="register-page__form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Name"
          name="displayName"
          autoComplete="name"
          maxLength={60}
          required
          error={fieldErrors.displayName}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={fieldErrors.email}
        />
        <PasswordField
          autoComplete="new-password"
          error={fieldErrors.password}
          describedBy="password-needs"
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordChecklist id="password-needs" password={password} />
        <SubmitButton busy={busy} busyLabel="Creating account…">
          Continue
        </SubmitButton>
        <p className="register-page__note">We’ll email you a 6-digit code to confirm it’s you.</p>
      </form>
    </AuthShell>
  );
}

// Takes no props.
RegisterPage.propTypes = {};
