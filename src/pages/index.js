import { useState } from 'react';
import { PageTitle } from '../components/common/Layout';
import VisitorForm from '../components/visitors/VisitorForm';

export default function RegisterPage() {
  const [demo, setDemo] = useState('');

  return (
    <div className="page-wrap">
      <PageTitle
        title="Register a Visitor"
        subheading="Print & Pack Tech Expo 2026 | December 19–21"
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
        <div className={`step ${demo ? 'current' : 'muted'}`}>
          <span>2</span>
          <div>
            <strong>Demo Preference</strong>
            <small>
              {demo
                ? demo === 'yes'
                  ? 'Demo requested'
                  : 'No demo needed'
                : 'Captured with visitor'}
            </small>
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

      <VisitorForm demo={demo} setDemo={setDemo} />
    </div>
  );
}
