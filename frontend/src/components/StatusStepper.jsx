import { Check } from 'lucide-react';
import { STATUS_META, STATUS_ORDER } from '../utils/format';

export default function StatusStepper({ status }) {
  const currentIndex = STATUS_ORDER.indexOf(status);

  return (
    <ol className="stepper" aria-label={`Order status: ${STATUS_META[status]?.label || status}`}>
      {STATUS_ORDER.map((step, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'todo';
        return (
          <li
            key={step}
            className={`stepper-step is-${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="stepper-node" aria-hidden="true">
              {state === 'done' ? <Check size={13} strokeWidth={3} /> : index + 1}
            </span>
            <span className="stepper-label">{STATUS_META[step].label}</span>
          </li>
        );
      })}
    </ol>
  );
}
