import { Header } from '@/components/Header';
import { GraphLab } from '@/components/GraphLab';

// Halaman /lab untuk simulasi dan visualisasi algoritma graph (BFS, DFS, Dijkstra, Tree)
export default function LabPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main>
        <GraphLab />
      </main>
    </div>
  );
}
