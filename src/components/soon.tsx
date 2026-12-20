import { Bird, Heading } from './ui';

/** Placeholder while a section is being built; the same feature already works on smartlabs.lk. */
export function Soon({ title, path, bird = 2 }: { title: string; path: string; bird?: number }) {
  return <div className="page"><Heading title={title} text="This part of PTE Studio is being built." />
    <section className="panel soon"><Bird n={bird} /><h3>Use it on smartlabs.lk for now</h3><p>Sign in there with this same account. Your credits and results are shared.</p><a className="button" href={`https://www.smartlabs.lk${path}`} target="_blank" rel="noreferrer">Open on smartlabs.lk</a></section></div>;
}
