import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateBrutoPage from './pages/CreateBrutoPage';
import DojoPage from './pages/DojoPage';
import ArenaPage from './pages/ArenaPage';
import { Button } from '@/components/ui/8bit/button';
import GameBackground from '@/components/game/GameBackground';

export default function App() {
  return (
    <div className="min-h-screen bg-background text-foreground dark">
      <GameBackground />
      <nav className="bg-card/80 backdrop-blur-sm border-b border-border px-6 py-3 flex items-center gap-6 relative z-10">
        <Link to="/" className="text-xl font-bold text-red-500 retro">
          EL BRUTO
        </Link>
        <Button variant="ghost" font="retro" size="sm" asChild>
          <Link to="/crear">Crear Bruto</Link>
        </Button>
        <Button variant="ghost" font="retro" size="sm" asChild>
          <Link to="/arena">Arena</Link>
        </Button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/crear" element={<CreateBrutoPage />} />
          <Route path="/dojo" element={<DojoPage />} />
          <Route path="/arena" element={<ArenaPage />} />
        </Routes>
      </main>
    </div>
  );
}