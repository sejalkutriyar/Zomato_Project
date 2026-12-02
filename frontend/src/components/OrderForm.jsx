import { useState } from 'react';
import { ClipboardList, Loader2, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';

const EMPTY_FORM = { orderId: '', items: '', prepTime: '15', eta: '10' };

export default function OrderForm({ onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    const items = form.items.trim();
    if (items.length < 2) next.items = 'Describe at least one item';
    if (items.length > 300) next.items = 'Keep the item list under 300 characters';

    const prepTime = Number(form.prepTime);
    if (!Number.isInteger(prepTime) || prepTime < 1 || prepTime > 240) {
      next.prepTime = 'Enter 1–240 minutes';
    }

    const eta = Number(form.eta);
    if (!Number.isInteger(eta) || eta < 1 || eta > 120) {
      next.eta = 'Enter 1–120 minutes';
    }

    if (form.orderId.trim() && !/^[A-Za-z0-9_-]+$/.test(form.orderId.trim())) {
      next.orderId = 'Letters, numbers, - and _ only';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        items: form.items.trim(),
        prepTime: Number(form.prepTime),
        eta: Number(form.eta),
      };
      if (form.orderId.trim()) payload.orderId = form.orderId.trim();

      const { data } = await api.post('/orders', payload);
      setForm(EMPTY_FORM);
      onCreated?.(data);
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card order-form-card" aria-labelledby="new-order-title">
      <header className="card-head">
        <div className="card-title">
          <span className="icon-tile" aria-hidden="true">
            <ClipboardList size={18} />
          </span>
          <div>
            <h2 id="new-order-title">New order</h2>
            <p>Log an order from the kitchen or phone line.</p>
          </div>
        </div>
        <span className="pill-note">Ready in = prep + ETA</span>
      </header>

      <form className="order-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="new-order-id">
            Order ID <span className="optional">optional</span>
          </label>
          <input
            id="new-order-id"
            value={form.orderId}
            onChange={updateField('orderId')}
            placeholder="Auto-generated"
            autoComplete="off"
            aria-invalid={Boolean(errors.orderId)}
            aria-describedby={errors.orderId ? 'new-order-id-error' : undefined}
          />
          {errors.orderId && (
            <span className="field-error" id="new-order-id-error">
              {errors.orderId}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="new-order-items">Items</label>
          <input
            id="new-order-items"
            value={form.items}
            onChange={updateField('items')}
            placeholder="Paneer tikka, 2 butter naan"
            autoComplete="off"
            aria-invalid={Boolean(errors.items)}
            aria-describedby={errors.items ? 'new-order-items-error' : undefined}
          />
          {errors.items && (
            <span className="field-error" id="new-order-items-error">
              {errors.items}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="new-order-prep">Prep (min)</label>
          <input
            id="new-order-prep"
            type="number"
            inputMode="numeric"
            min="1"
            max="240"
            value={form.prepTime}
            onChange={updateField('prepTime')}
            aria-invalid={Boolean(errors.prepTime)}
            aria-describedby={errors.prepTime ? 'new-order-prep-error' : undefined}
          />
          {errors.prepTime && (
            <span className="field-error" id="new-order-prep-error">
              {errors.prepTime}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="new-order-eta">ETA (min)</label>
          <input
            id="new-order-eta"
            type="number"
            inputMode="numeric"
            min="1"
            max="120"
            value={form.eta}
            onChange={updateField('eta')}
            aria-invalid={Boolean(errors.eta)}
            aria-describedby={errors.eta ? 'new-order-eta-error' : undefined}
          />
          {errors.eta && (
            <span className="field-error" id="new-order-eta-error">
              {errors.eta}
            </span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" aria-hidden="true" />
                Creating…
              </>
            ) : (
              <>
                <Plus size={17} aria-hidden="true" />
                Add order
              </>
            )}
          </button>
        </div>
      </form>

      {submitError && (
        <p className="form-error" role="alert">
          {submitError}
        </p>
      )}
    </section>
  );
}
