import { notFound } from 'next/navigation';
import { Bank } from '@/components/practice/bank';
import { tasks } from '@/lib/tasks';

export default async function TaskPage({ params }: { params: Promise<{ task: string }> }) {
  const { task: id } = await params;
  const task = tasks.find(t => t.id === id);
  if (!task) notFound();
  return <Bank task={task} />;
}
