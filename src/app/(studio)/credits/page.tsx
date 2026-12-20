'use client';

import { useStudio } from '@/components/studio';
import { Heading, Icon } from '@/components/ui';
import { MAIN_SITE } from '@/lib/api';

export default function Credits() {
  const { credits } = useStudio();
  return <div className="page">
    <Heading title="A clear view of your credits." text="The same balance you see on smartlabs.lk and in the mobile app." />
    <div className="credit-rows">{credits.map(c => <section className="panel" key={c.id}><span className="skill-icon speaking"><Icon name={c.id === 'mock' ? 'mock' : 'sparkles'} /></span>
      <strong>{c.unlimited ? 'Unlimited' : c.paid}</strong><b>{c.label}</b>{c.expires && <p>Plan ends {new Date(c.expires).toLocaleDateString()}</p>}</section>)}</div>
    <div className="notice"><Icon name="shield" />You pay for credits on smartlabs.lk. Sign in there with this same account and they appear here once the payment is confirmed.</div>
    <div className="quick"><a className="button" href={`${MAIN_SITE}/credits`} target="_blank" rel="noreferrer">Buy AI credits</a><a className="button secondary" href={`${MAIN_SITE}/mock-tests`} target="_blank" rel="noreferrer">Buy mock credits</a></div>
  </div>;
}
