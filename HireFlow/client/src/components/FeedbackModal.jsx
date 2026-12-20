import React, { useEffect, useState } from 'react';
import Modal from './Modal';

export default function FeedbackModal({ open, onClose, onSubmit, interview, saving }) {
  const [form, setForm] = useState({
    rating: 4,
    recommendation: 'Hire',
    strengths: '',
    concerns: '',
    notes: '',
  });

  useEffect(() => {
    if (interview?.feedback?.rating) {
      setForm({
        rating: interview.feedback.rating,
        recommendation: interview.feedback.recommendation || 'Hire',
        strengths: interview.feedback.strengths || '',
        concerns: interview.feedback.concerns || '',
        notes: interview.feedback.notes || '',
      });
    } else {
      setForm({ rating: 4, recommendation: 'Hire', strengths: '', concerns: '', notes: '' });
    }
  }, [interview, open]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, rating: Number(form.rating) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Interview Feedback"
      subtitle={interview ? `${interview.candidate?.fullName} • ${interview.job?.title}` : ''}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Rating (1-5)</label>
            <select className="input" value={form.rating} onChange={set('rating')}>
              {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} / 5</option>)}
            </select>
          </div>
          <div>
            <label className="label">Recommendation</label>
            <select className="input" value={form.recommendation} onChange={set('recommendation')}>
              <option value="Strong Hire">Strong Hire</option>
              <option value="Hire">Hire</option>
              <option value="Hold">Hold</option>
              <option value="No Hire">No Hire</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label">Strengths</label>
          <textarea className="input min-h-[70px]" value={form.strengths} onChange={set('strengths')} />
        </div>
        <div>
          <label className="label">Concerns / Areas to Improve</label>
          <textarea className="input min-h-[60px]" value={form.concerns} onChange={set('concerns')} />
        </div>
        <div>
          <label className="label">Additional Notes</label>
          <textarea className="input min-h-[60px]" value={form.notes} onChange={set('notes')} />
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Submitting...' : 'Save Feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
