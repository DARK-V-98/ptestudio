import { award, icons, livePip, portrait, type IconName } from '@/lib/art';

// All markup passed below is static artwork from lib/art.ts.
const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } });
export const Icon = ({ name }: { name: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" {...html(icons[name])} />;
export const Award = ({ n }: { n: number }) => <svg className="prize" viewBox="0 0 64 64" aria-hidden="true" {...html(award(n))} />;
export const Portrait = ({ n }: { n: number }) => <svg viewBox="0 0 100 100" aria-hidden="true" {...html(portrait(n))} />;
export const LivePip = ({ mode = 'wave' }: { mode?: string }) => <svg className={`livePip ${mode}`} viewBox="0 0 120 100" aria-hidden="true" {...html(livePip)} />;
export const Bird = ({ n }: { n: number }) => <span aria-hidden="true" className={`pip p${n}`} />;
export const NavArt = ({ icon, paint }: { icon: IconName; paint: string }) => <span className="navArt" style={{ '--paint': paint } as React.CSSProperties}><Icon name={icon} /></span>;
/** The official SmartLabs logo. */
// eslint-disable-next-line @next/next/no-img-element
export const Logo = () => <img className="logo" src="/studio/logo.webp" width={720} height={125} alt="SmartLabs" />;

export const Heading = ({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) => (
  <div className="page-heading"><div><h1>{title}</h1><p>{text}</p></div>{children}</div>
);
export const Loading = ({ text = 'Opening your studio…' }) => <div className="loading" role="status"><LivePip />{text}</div>;
