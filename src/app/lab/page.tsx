import { Header } from '@/components/Header';
import { GraphLab } from '@/components/GraphLab';

export default function LabPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main>
        <GraphLab />
      </main>
    </div>
  );
}
