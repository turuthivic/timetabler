import { useEffect } from 'react';
import { useClassStore } from '../stores/useClassStore';
import { useSubjectStore } from '../stores/useSubjectStore';
import { useTeacherStore } from '../stores/useTeacherStore';
import { useVenueStore } from '../stores/useVenueStore';
import { useAllocationStore } from '../stores/useAllocationStore';

interface StatCardProps {
  label: string;
  count: number;
  loading: boolean;
}

function StatCard({ label, count, loading }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-800">
        {loading ? '\u2014' : count}
      </p>
    </div>
  );
}

export function DashboardPage() {
  const classes = useClassStore();
  const subjects = useSubjectStore();
  const teachers = useTeacherStore();
  const venues = useVenueStore();
  const allocations = useAllocationStore();

  useEffect(() => {
    classes.fetchAll();
    subjects.fetchAll();
    teachers.fetchAll();
    venues.fetchAll();
    allocations.fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of your timetabling data
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          label="Classes"
          count={classes.items.length}
          loading={classes.loading}
        />
        <StatCard
          label="Subjects"
          count={subjects.items.length}
          loading={subjects.loading}
        />
        <StatCard
          label="Teachers"
          count={teachers.items.length}
          loading={teachers.loading}
        />
        <StatCard
          label="Venues"
          count={venues.items.length}
          loading={venues.loading}
        />
        <StatCard
          label="Allocations"
          count={allocations.items.length}
          loading={allocations.loading}
        />
      </div>
    </div>
  );
}
