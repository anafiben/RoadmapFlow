import Header from '@/components/common/Header';
import RoadmapGrid from '@/components/roadmap/RoadmapGrid';
import Legend from '@/components/roadmap/Legend';
import FilterControls from '@/components/roadmap/FilterControls';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Filter, Plus, Download } from 'lucide-react';

export default function Roadmap() {
  return (
    <div className="min-h-screen bg-gradient-dark">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-100 mb-1 font-rubik">מפת דרכים שנתית</h1>
                  <p className="text-slate-400">תצוגה כרונולוגית של כל הפרויקטים לשנת 2025</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" className="gap-2">
                  <Filter className="w-4 h-4" />
                  סינון
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="w-4 h-4" />
                  ייצוא
                </Button>
                <Button className="bg-primary hover:bg-primary/80 text-white gap-2">
                  <Plus className="w-4 h-4" />
                  פרויקט חדש
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Filter Controls */}
        <div className="mb-6">
          <FilterControls />
        </div>

        {/* Legend */}
        <div className="mb-6">
          <Legend />
        </div>

        {/* Roadmap Grid */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
            <RoadmapGrid />
          </Card>
        </div>
      </main>
    </div>
  );
}