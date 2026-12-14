import { useState } from 'react';
import { DEFAULT_INDUSTRIES } from '../../constants/vdms';
import { resolveImageUrl } from '../../utils/imageUrl';
import ImageField from '../common/ImageField';
import { Dialog, Field, Glyph } from '../common/Layout';

export default function VisitorEditModal({ visitor, industries = DEFAULT_INDUSTRIES, onClose, onSave }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!visitor) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (file) formData.set('visiting_card', file);
    setBusy(true);
    try {
      await onSave(visitor.id, formData);
    } finally {
      setBusy(false);
    }
  }

  const industryOptions = Array.from(new Set([...industries, visitor.industry_type].filter(Boolean)));

  return (
    <Dialog title={`Edit ${visitor.customer_name}`} wide onClose={onClose}>
      <form className="visitor-edit-form" onSubmit={handleSubmit}>
        <div className="field-grid">
          <Field label="Customer Name" required>
            <input name="customer_name" defaultValue={visitor.customer_name} required />
          </Field>
          <Field label="Company Name" required>
            <input name="company_name" defaultValue={visitor.company_name} required />
          </Field>
          <Field label="Email Address" required>
            <input name="email" type="email" defaultValue={visitor.email} required />
          </Field>
          <Field label="Phone Number" required>
            <input
              name="phone"
              type="tel"
              defaultValue={visitor.phone}
              maxLength={20}
              pattern="\+?[0-9][0-9\s().-]*[0-9]"
              title="Enter a valid mobile or landline number."
              required
            />
          </Field>
          <Field label="Industry Type" required>
            <select name="industry_type" defaultValue={visitor.industry_type} required>
              {industryOptions.map((industry) => <option key={industry} value={industry}>{industry}</option>)}
            </select>
          </Field>
          <Field label="City" required>
            <input name="industry_city" defaultValue={visitor.industry_city} required />
          </Field>
          <Field label="State" required>
            <input name="industry_state" defaultValue={visitor.industry_state} required />
          </Field>
          <Field label="Priority" required>
            <select name="priority" defaultValue={visitor.priority || 'Medium'} required>
              {['High', 'Medium', 'Low'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </Field>
          <Field label="Interest" required>
            <select name="interest" defaultValue={visitor.interest || 'Medium'} required>
              {['High', 'Medium', 'Low'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </Field>
          <Field label="Demo Requested" required>
            <select name="demo_requested" defaultValue={visitor.demo_requested ? 'true' : 'false'} required>
              <option value="true">Interested</option>
              <option value="false">Not Interested</option>
            </select>
          </Field>
          <div className="field full visitor-edit-card-field">
            <label>Visiting Card <span className="optional">OPTIONAL</span></label>
            {visitor.visiting_card && (
              <img
                className="visitor-edit-card-preview"
                src={resolveImageUrl(visitor.visiting_card_url || visitor.visiting_card)}
                alt={`${visitor.customer_name}'s current visiting card`}
              />
            )}
            <ImageField file={file} setFile={setFile} label="Replace visiting card" />
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="button primary" disabled={busy}>
            <Glyph name="check" /> {busy ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
