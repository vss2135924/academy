const STEPS = [
  {
    number: '01',
    title: 'Authenticate with Google',
    description:
      'Sign in once with your Google account so every inquiry is verified, spam-free, and tied privately to your organization.',
  },
  {
    number: '02',
    title: 'Submit your technical brief',
    description:
      'Specify your architecture topic, urgency, and system constraints. You can edit or withdraw pending briefs at any time.',
  },
  {
    number: '03',
    title: 'Receive a principal review',
    description:
      'A senior engineer reviews your brief within four business hours and responds to your verified email with concrete next steps.',
  },
];

export function ProcessSection() {
  return (
    <section id="process" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-blue-700 mb-3">Intake Workflow</p>
          <h2
            className="font-display font-bold tracking-tight text-slate-900 leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            Verified identity before every engagement brief.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-200 pt-10">
          {STEPS.map((step) => (
            <div key={step.number} className="flex flex-col">
              <span className="font-mono text-sm font-medium text-blue-700 tabular-nums mb-3">
                {step.number}
              </span>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-2.5">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
