import { useEffect, useState } from 'react';
import { DEFAULT_PRESENTERS } from '../../constants/vdms';
import { useNotice } from '../../context/NotificationContext';
import { vdmsApi } from '../../services/api';
import ImageField from '../common/ImageField';
import { Field, Glyph } from '../common/Layout';

export default function FeedbackForm({ questions, onCreated }) {
  const { setNotice } = useNotice();
  const [visitors, setVisitors] = useState([]);
  const [selected, setSelected] = useState('');
  const [presenter, setPresenter] = useState('');
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    vdmsApi
      .listFeedbackVisitors()
      .then(setVisitors)
      .catch((err) =>
        setNotice({
          type: 'error',
          title: 'Could not load visitors',
          message: err.message,
        })
      );
  }, [setNotice]);

  const visitor = visitors.find((x) => String(x.id) === selected);

  async function handleSubmit(e) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    if (!image) {
      setNotice({
        type: 'error',
        title: 'Demonstration photo required',
        message: 'Attach one photo after confirming attendees are comfortable with it.',
      });
      return;
    }

    const answers = questions.map((q) => {
      const answer = String(form.get(`q_${q.id}`) || '');
      const followUp = q.follow_up_prompt
        ? String(form.get(`q_${q.id}_followup`) || '')
        : '';
      return {
        id: q.id,
        prompt: q.prompt,
        answer: followUp ? `${answer} — ${followUp}` : answer,
      };
    });

    setBusy(true);
    try {
      await vdmsApi.createFeedback({
        visitor_id: Number(selected),
        presenter_name: presenter,
        demo_status: form.get('demo_status'),
        notes: form.get('notes') || '',
        answers,
      }, image);

      setNotice({
        type: 'success',
        title: 'Feedback recorded',
        message: 'The demo feedback is now saved in your feedback records.',
      });
      if (form.get('demo_status') === 'given') {
        const savedVisitorId = Number(selected);
        setVisitors((current) => current.filter((item) => item.id !== savedVisitorId));
      }
      formElement.reset();
      setSelected('');
      setPresenter('');
      setImage(null);
      onCreated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Could not save feedback',
        message: err.message,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card feedback-form" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <span className="section-index">01</span>
          <div>
            <h2>Demo Details</h2>
          </div>
        </div>
      </div>

      <div className="field-grid">
        <Field label="Visitor" required>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} required>
            <option value="">Select a registered visitor</option>
            {visitors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.customer_name} · {v.company_name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Customer Name">
          <input readOnly value={visitor?.customer_name || ''} placeholder="Auto-filled from visitor record" />
        </Field>

        <Field label="Company Name">
          <input readOnly value={visitor?.company_name || ''} placeholder="Auto-filled from visitor record" />
        </Field>

        <Field label="Demo Presenter" required>
          <select value={presenter} onChange={(e) => setPresenter(e.target.value)} required>
            <option value="">Select a team member</option>
            {DEFAULT_PRESENTERS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Phone Number">
          <input
            readOnly
            value={visitor?.phone || ''}
            placeholder="Auto-filled from visitor record"
          />
        </Field>

        <Field label="Email Address">
          <input
            readOnly
            value={visitor?.email || ''}
            placeholder="Auto-filled from visitor record"
          />
        </Field>

        <Field label="Demo Date">
          <input readOnly value={visitor ? new Date().toLocaleDateString() : ''} placeholder="Auto-filled for today" />
        </Field>

        <Field label="Demo Outcome" required>
          <select name="demo_status" defaultValue="given">
            <option value="given">Demo given</option>
            <option value="not_given">Demo not given</option>
          </select>
        </Field>
      </div>

      <div className="section-heading question-heading">
        <div>
          <span className="section-index">02</span>
          <div>
            <h2>Customer Feedback</h2>
            <p>Ten structured questions captured for each demonstration.</p>
          </div>
        </div>
        <span className="question-count">{questions.length} QUESTIONS</span>
      </div>

      <div className="questions-list">
        {questions.map((q, i) => (
          <div className="question-row" key={q.id}>
            <div className="question-number">{String(i + 1).padStart(2, '0')}</div>
            <div className="question-content">
              <label>
                {q.prompt}
                {q.required && <em>*</em>}
              </label>
              {q.prompt.toLowerCase().includes('configure') && (
                <small className="pending-tag">PROMPT PLACEHOLDER</small>
              )}
              {q.input_type === 'choice' || q.input_type === 'choice_with_followup' ? (
                <select name={`q_${q.id}`} required={q.required} defaultValue="">
                  <option value="">Choose an answer</option>
                  {q.options
                    .split(',')
                    .filter(Boolean)
                    .map((option) => (
                      <option key={option.trim()} value={option.trim()}>
                        {option.trim()}
                      </option>
                    ))}
                </select>
              ) : q.input_type === 'textarea' ? (
                <textarea
                  name={`q_${q.id}`}
                  rows="2"
                  placeholder="Share the customer's response…"
                  required={q.required}
                />
              ) : (
                <input
                  name={`q_${q.id}`}
                  placeholder="Add response"
                  required={q.required}
                />
              )}
              {q.follow_up_prompt && (
                <textarea
                  name={`q_${q.id}_followup`}
                  rows="2"
                  placeholder={q.follow_up_prompt}
                  required={q.follow_up_required}
                  aria-label={q.follow_up_prompt}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="section-heading question-heading">
        <div>
          <span className="section-index">03</span>
          <div>
            <h2>Notes &amp; Supporting Image</h2>
            <p>Attach one demonstration photo. Ask attendees before taking or using the photo.</p>
          </div>
        </div>
      </div>

      <div className="field-grid">
        <div className="field full">
          <label>
            Presenter Notes <span className="optional">OPTIONAL</span>
          </label>
          <textarea
            name="notes"
            rows="3"
            placeholder="Key takeaways, follow-up actions, or machine requirements…"
          />
        </div>
      </div>

      <div className="supporting-upload">
        <ImageField file={image} setFile={setImage} label="Demonstration photo · required" />
      </div>

      <div className="form-footer">
        <button
          type="submit"
          className="button primary"
          disabled={busy || !selected || !presenter}
        >
          {busy ? 'Saving feedback…' : 'Submit Feedback'}
          <Glyph name="arrow" />
        </button>
      </div>
    </form>
  );
}
