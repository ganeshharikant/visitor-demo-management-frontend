import { useState } from 'react';
import { INDUSTRIES } from '../constants/vdms';
import { vdmsApi } from '../services/api';
import ImageField from './ImageField';
import { Field, Glyph, PageTitle } from './Layout';

function VisitorForm({ setNotice, onCreated }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const formElement = e.currentTarget;

    if (!demo) {
      setNotice({
        type: 'error',
        title: 'Choose a demo preference',
        message: 'Please confirm whether this visitor would like a product demonstration.',
      });
      return;
    }

    const body = new FormData(formElement);
    if (file) body.set('visiting_card', file);
    body.set('demo_requested', demo === 'yes' ? 'true' : 'false');

    setBusy(true);
    try {
      const result = await vdmsApi.createVisitor(body);
      setNotice({
        type: result.email_error ? 'warning' : 'success',
        title: result.email_error
          ? 'Visitor registered · email needs setup'
          : 'Visitor registered successfully',
        message: result.email_error
          ? 'The visitor record is saved. Email delivery is logged for follow-up—configure SMTP and attachments in the backend .env to enable sending.'
          : 'The visitor has been added and the brochure email was sent.',
      });
      formElement.reset();
      setFile(null);
      setDemo('');
      onCreated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Could not register visitor',
        message: err.message,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <span className="section-index">01</span>
          <div>
            <h2>Visitor Information</h2>
            <p>Capture the contact and company details your team needs to follow up.</p>
          </div>
        </div>
        <span className="required-note">
          <i /> Required fields
        </span>
      </div>

      <div className="field-grid">
        <Field label="Customer Name" required>
          <input name="customer_name" placeholder="e.g. Priya Sharma" required />
        </Field>

        <Field label="Company Name" required>
          <input name="company_name" placeholder="Company or organization" required />
        </Field>

        <Field label="Email Address" required>
          <input name="email" type="email" placeholder="name@company.com" required />
        </Field>

        <Field label="Phone Number" required>
          <input name="phone" type="tel" placeholder="+91 98765 43210" required />
        </Field>

        <Field label="Industry Type" required>
          <select name="industry_type" defaultValue="" required>
            <option value="" disabled>
              Select an industry
            </option>
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </Field>

        <Field label="City" required>
          <input name="industry_city" placeholder="e.g. Bengaluru" required />
        </Field>

        <Field label="State" required>
          <input name="industry_state" placeholder="e.g. Karnataka" required />
        </Field>

        <div className="field full">
          <label>
            Visiting Card <span className="optional">OPTIONAL</span>
          </label>
          <ImageField file={file} setFile={setFile} />
        </div>
      </div>

      <div className="demo-question">
        <div className="question-icon">
          <Glyph name="spark" />
        </div>
        <div className="question-copy">
          <strong>Does this customer require a product demo?</strong>
          <span>Select the visitor&apos;s current interest level.</span>
        </div>
        <div className="radio-options">
          <button
            type="button"
            className={demo === 'yes' ? 'selected' : ''}
            onClick={() => setDemo('yes')}
          >
            <span className="radio" />
            Yes, interested
          </button>
          <button
            type="button"
            className={demo === 'no' ? 'selected' : ''}
            onClick={() => setDemo('no')}
          >
            <span className="radio" />
            Not right now
          </button>
        </div>
      </div>

      <div className="form-footer">
        <span>All records are stored in your local MySQL database.</span>
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? 'Saving visitor…' : 'Register Visitor'}
          <Glyph name="arrow" />
        </button>
      </div>
    </form>
  );
}

export default function VisitorRegistration({ setNotice, onCreated }) {
  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        Workspace <span>/</span> Visitors <span>/</span> <strong>New Registration</strong>
      </div>

      <PageTitle
        eyebrow="Visitor Management"
        title="Register a Visitor"
        description="Record new visitor details, upload their visiting card, and capture demo interest."
      />

      <div className="stepper">
        <div className="step current">
          <span>1</span>
          <div>
            <strong>Visitor Details</strong>
            <small>Contact &amp; company</small>
          </div>
        </div>
        <div className="step-line" />
        <div className="step muted">
          <span>2</span>
          <div>
            <strong>Demo Preference</strong>
            <small>Captured with visitor</small>
          </div>
        </div>
        <div className="step-line" />
        <div className="step muted">
          <span>3</span>
          <div>
            <strong>Confirmation</strong>
            <small>Email &amp; follow-up</small>
          </div>
        </div>
      </div>

      <VisitorForm setNotice={setNotice} onCreated={onCreated} />

      <div className="page-foot">
        <span>P3 · Visitor &amp; Demo Management</span>
        <small>Local MySQL &amp; Uploads</small>
      </div>
    </div>
  );
}

