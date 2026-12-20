import { Shell } from '@/components/shell';
import { StudioProvider } from '@/components/studio';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <StudioProvider><Shell>{children}</Shell></StudioProvider>;
}
