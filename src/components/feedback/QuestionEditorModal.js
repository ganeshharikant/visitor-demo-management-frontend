import { useEffect, useState } from 'react';
import { useNotice } from '../../context/NotificationContext';
import { Dialog } from '../common/Layout';

export default function QuestionEditorModal({ open, questions, onClose, onSaved }) {
  const { setNotice } = useNotice();
  const [drafts, setDrafts] = useState(questions);

  useEffect(() => {
    setDrafts(questions);
  }, [questions, open]);

  if (!open) return null;

  function handleSave(e) {
    e.preventDefault();
    onSaved(drafts);
    onClose();
    setNotice({
      type: 'success',
      title: 'Questions updated',
      message: 'Your 10 feedback questions have been saved.',
    });
  }

  return (
    <Dialog title="Configure Feedback Questions" wide onClose={onClose}>
      <form onSubmit={handleSave}>
        <div className="question-edit-list">
          {drafts.map((q, idx) => (
            <div className="question-edit-row" key={q.id}>
              <div className="question-edit-head">
                <strong>Question {String(idx + 1).padStart(2, '0')}</strong>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((item) =>
                          item.id === q.id ? { ...item, required: e.target.checked } : item
                        )
                      )
                    }
                  />
                  Required
                </label>
              </div>
              <div className="question-edit-grid">
                <input
                  value={q.prompt}
                  required
                  placeholder="Question prompt"
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((item) =>
                        item.id === q.id ? { ...item, prompt: e.target.value } : item
                      )
                    )
                  }
                />
                <select
                  value={q.input_type}
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((item) =>
                        item.id === q.id ? { ...item, input_type: e.target.value } : item
                      )
                    )
                  }
                >
                  <option value="text">Short text</option>
                  <option value="textarea">Long text</option>
                  <option value="choice">Dropdown choice</option>
                </select>
                <input
                  value={q.options}
                  disabled={q.input_type !== 'choice'}
                  placeholder={
                    q.input_type === 'choice'
                      ? 'Comma-separated options (e.g. Yes, No, Maybe)'
                      : 'Options (only for dropdown)'
                  }
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((item) =>
                        item.id === q.id ? { ...item, options: e.target.value } : item
                      )
                    )
                  }
                />
              </div>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary">
            Save 10 Questions
          </button>
        </div>
      </form>
    </Dialog>
  );
}
