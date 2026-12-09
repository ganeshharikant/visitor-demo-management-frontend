import { useEffect, useState } from 'react';
import { vdmsApi } from '../services/api';
import ImageField from './ImageField';
import { Field, Glyph, PageTitle } from './Layout';

function FeedbackForm({ setNotice, onCreated }) {
  const [customers, setCustomers] = useState([]);
  const [presenters, setPresenters] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState('');
  const [presenter, setPresenter] = useState('');
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [newPresenter, setNewPresenter] = useState('');

  useEffect(() => {
    Promise.all([
      vdmsApi.listCustomers(),
      vdmsApi.listPresenters(),
      vdmsApi.listQuestions(),
    ])
      .then(([c, p, q]) => {
        setCustomers(c);
        setPresenters(p);
        setQuestions(q);
      })
      .catch((err) =>
        setNotice({
          type: 'error',
          title: 'Could not load feedback setup',
          message: err.message,
        })
      );
  }, [setNotice]);

  const customer = customers.find((x) => String(x.id) === selected);

  async function handleAddPresenter() {
    if (!newPresenter.trim()) return;
    try {
      const created = await vdmsApi.addPresenter(newPresenter.trim());
      setPresenters((prev) => [...prev, created]);
      setPresenter(String(created.id));
      setNewPresenter('');
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Could not add presenter',
        message: err.message,
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const answers = {};
    questions.forEach((q) => {
      answers[q.id] = form.get(`q_${q.id}`) || '';
    });

    setBusy(true);
    try {
      const result = await vdmsApi.createFeedback({
        visitor_id: Number(selected),
        presenter_id: Number(presenter),
        demo_status: form.get('demo_status'),
        notes: form.get('notes') || '',
        answers,
      });

      if (image) {
        await vdmsApi.uploadFeedbackImage(result.id, image);
      }

      setNotice({
        type: 'success',
        title: 'Feedback recorded',
        message: 'The demo feedback is now saved in your feedback records.',
      });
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
            <p>Select a registered visitor, presenter, and record the outcome.</p>
          </div>
        </div>
      </div>

      <div className="field-grid">
        <Field label="Customer" required>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} required>
            <option value="">Select a registered customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.customer_name} · {c.company_name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Demo Presenter" required>
          <select value={presenter} onChange={(e) => setPresenter(e.target.value)} required>
            <option value="">Select a team member</option>
            {presenters.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Phone Number">
          <input
            readOnly
            value={customer?.phone || ''}
            placeholder="Auto-filled from visitor record"
          />
        </Field>

        <Field label="Email Address">
          <input
            readOnly
            value={customer?.email || ''}
            placeholder="Auto-filled from visitor record"
          />
        </Field>

        <Field label="Demo Outcome" required>
          <select name="demo_status" defaultValue="given">
            <option value="given">Demo given</option>
            <option value="not_given">Demo not given</option>
          </select>
        </Field>

        <div className="field presenter-add">
          <label>Add a Presenter</label>
          <div className="inline-add">
            <input
              value={newPresenter}
              onChange={(e) => setNewPresenter(e.target.value)}
              placeholder="Team member name"
            />
            <button type="button" className="button secondary" onClick={handleAddPresenter}>
              <Glyph name="plus" size={15} /> Add
            </button>
          </div>
        </div>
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
              {q.input_type === 'choice' ? (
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
            </div>
          </div>
        ))}
      </div>

      <div className="section-heading question-heading">
        <div>
          <span className="section-index">03</span>
          <div>
            <h2>Notes &amp; Supporting Image</h2>
            <p>Add presenter observations or a photo from the demo session.</p>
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
        <ImageField file={image} setFile={setImage} label="Supporting image" />
      </div>

      <div className="form-footer">
        <span>Answers are linked to the selected visitor record.</span>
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

export default function FeedbackEntry({ setNotice, onCreated }) {
  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        Workspace <span>/</span> Demos <span>/</span> <strong>Feedback Form</strong>
      </div>
      <PageTitle
        eyebrow="Demo Follow-up"
        title="Record Demo Feedback"
        description="Log demonstration outcomes, presenter notes, and customer responses."
      />
      <FeedbackForm setNotice={setNotice} onCreated={onCreated} />
    </div>
  );
}
