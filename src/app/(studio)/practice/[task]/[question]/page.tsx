import { notFound } from 'next/navigation';
import { Runner } from '@/components/practice/runner';
import { tasks } from '@/lib/tasks';

export default async function QuestionPage({ params }: { params: Promise<{ task: string; question: string }> }) {
  const p = await params;
  const task = tasks.find(t => t.id === p.task);
  if (!task) notFound();
  return <Runner task={task} id={decodeURIComponent(p.question)} />;
}
