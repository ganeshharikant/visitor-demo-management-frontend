import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_INDUSTRIES } from '../../constants/vdms';
import { useNotice } from '../../context/NotificationContext';
import { vdmsApi } from '../../services/api';
import ImageField from '../common/ImageField';
import { Field, Glyph } from '../common/Layout';

export default function VisitorForm({ demo, setDemo, onCreated }) {
  const { setNotice } = useNotice();
  const [industries, setIndustries] = useState(DEFAULT_INDUSTRIES);
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [customIndustry, setCustomIndustry] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadIndustries = useCallback(() => {
    vdmsApi
      .listIndustries()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setIndustries(list);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadIndustries();
  }, [loadIndustries]);

  async function handleSubmit(e) {
    e.preventDefault();
    const formElement = e.currentTarget;

    if (selectedIndustry === 'Other' && !customIndustry.trim()) {
      setNotice({
        type: 'error',
        title: 'Enter industry name',
        message: 'Please specify the industry name when "Other" is selected.',
      });
      return;
    }

    if (!demo) {
      setNotice({
        type: 'error',
        title: 'Choose a demo preference',
        message: 'Please confirm whether this visitor would like a product demonstration.',
      });
      return;
    }

    const body = new FormData(formElement);
    body.set('industry_type', selectedIndustry);
    if (selectedIndustry === 'Other') {
      body.set('custom_industry', customIndustry.trim());
    }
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
          ? 'The visitor record is saved. Email delivery is marked for follow-up—configure SMTP in the backend .env to enable sending.'
          : 'The visitor has been added and the brochure email was sent.',
      });
      formElement.reset();
      setSelectedIndustry('');
      setCustomIndustry('');
      setFile(null);
      setDemo('');
      loadIndustries();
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
          <input
            name="phone"
            type="tel"
            placeholder="Mobile or landline number"
            maxLength={20}
            pattern="\+?[0-9][0-9\s().-]*[0-9]"
            title="Enter a valid mobile or landline number using digits, spaces, +, parentheses, dots, or hyphens."
            onInput={(e) => {
              const value = e.currentTarget.value.trim();
              const digits = value.replace(/\D/g, '');
              const validFormat = /^\+?[0-9][0-9\s().-]*[0-9]$/.test(value);
              e.currentTarget.setCustomValidity(
                value && (!validFormat || digits.length < 7 || digits.length > 15)
                  ? 'Enter a valid mobile or landline number with 7 to 15 digits.'
                  : ''
              );
            }}
            required
          />
        </Field>

        <Field label="Industry Type" required>
          <select
            name="industry_type"
            value={selectedIndustry}
            onChange={(e) => {
              setSelectedIndustry(e.target.value);
              if (e.target.value !== 'Other') setCustomIndustry('');
            }}
            required
          >
            <option value="" disabled>
              Select an industry
            </option>
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </Field>

        {selectedIndustry === 'Other' && (
          <Field label="Specify Industry Name" required>
            <input
              name="custom_industry"
              value={customIndustry}
              onChange={(e) => setCustomIndustry(e.target.value)}
              placeholder="e.g. Textiles"
              required
            />
          </Field>
        )}

        <Field label="City" required>
          <input name="industry_city" placeholder="e.g. Bengaluru" required />
        </Field>

        <Field label="State" required>
          <input name="industry_state" placeholder="e.g. Karnataka" required />
        </Field>

        <Field label="Priority" required>
          <select name="priority" defaultValue="Medium" required>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </Field>

        <Field label="Interest" required>
          <select name="interest" defaultValue="Medium" required>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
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
        <span />
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? 'Saving visitor…' : 'Register Visitor'}
          <Glyph name="arrow" />
        </button>
      </div>
    </form>
  );
}
