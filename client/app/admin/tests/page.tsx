'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Plus,
  FileText,
  Calendar,
  Users,
  Trophy,
  Edit2,
  Eye,
  Trash2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card, Badge, Modal, Input, Select, Table } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { formatDate } from '@/lib/utils';
import { Test, Batch, Mark, Student } from '@/types';
import { SUBJECTS } from '@/lib/constants';

export default function TestsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [selectedBatch, setSelectedBatch] = useState('');

  const queryClient = useQueryClient();

  // Fetch tests
  const { data: testsData, isLoading } = useQuery({
    queryKey: ['tests', selectedBatch],
    queryFn: () => api.getTests({ batchId: selectedBatch || undefined }),
  });

  // Fetch batches
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  const tests: Test[] = (testsData as any)?.data || [];
  const batches: Batch[] = (batchesData as any)?.data || [];

  const batchOptions = [
    { value: '', label: 'All Batches' },
    ...batches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const handleEnterMarks = (test: Test) => {
    setSelectedTest(test);
    setIsMarksModalOpen(true);
  };

  const handleViewResults = (test: Test) => {
    setSelectedTest(test);
    setIsResultsModalOpen(true);
  };

  const columns = [
    {
      key: 'name',
      header: 'Test',
      render: (test: Test) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{test.name}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{test.subject}</p>
        </div>
      ),
    },
    {
      key: 'batch',
      header: 'Batch',
      render: (test: Test) => (
        <Badge variant="primary">
          {typeof test.batchId === 'object' ? test.batchId.name : 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'totalMarks',
      header: 'Total Marks',
      render: (test: Test) => (
        <span className="font-medium">{test.totalMarks}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (test: Test) => (
        <span className="text-gray-600 dark:text-gray-400">
          {formatDate(test.date)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (test: Test) => (
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleEnterMarks(test)}
          >
            <Edit2 className="w-4 h-4" />
            Enter Marks
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewResults(test)}
          >
            <Eye className="w-4 h-4" />
            Results
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Tests & Marks
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Create tests and manage student marks
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Create Test
        </Button>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <Select
          value={selectedBatch}
          onChange={setSelectedBatch}
          options={batchOptions}
          className="sm:w-48"
        />
      </Card>

      {/* Tests Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <Table
          data={tests}
          columns={columns}
          keyExtractor={(test) => test._id}
          emptyMessage="No tests found"
        />
      )}

      {/* Create Test Modal */}
      <CreateTestModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        batches={batches}
      />

      {/* Enter Marks Modal */}
      {selectedTest && (
        <EnterMarksModal
          isOpen={isMarksModalOpen}
          onClose={() => { setIsMarksModalOpen(false); setSelectedTest(null); }}
          test={selectedTest}
        />
      )}

      {/* View Results Modal */}
      {selectedTest && (
        <ResultsModal
          isOpen={isResultsModalOpen}
          onClose={() => { setIsResultsModalOpen(false); setSelectedTest(null); }}
          test={selectedTest}
        />
      )}
    </div>
  );
}

// Create Test Modal
function CreateTestModal({
  isOpen,
  onClose,
  batches,
}: {
  isOpen: boolean;
  onClose: () => void;
  batches: Batch[];
}) {
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    batchId: '',
    totalMarks: '100',
    date: new Date().toISOString().split('T')[0],
  });

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createTest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      onClose();
      setFormData({
        name: '',
        subject: '',
        batchId: '',
        totalMarks: '100',
        date: new Date().toISOString().split('T')[0],
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      totalMarks: parseInt(formData.totalMarks),
    });
  };

  const subjectOptions = SUBJECTS.map((s) => ({ value: s, label: s }));
  const batchOptions = batches.map((b) => ({ value: b._id, label: b.name }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Test">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Test Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Chapter 1 Unit Test"
          required
        />

        <Select
          label="Subject"
          value={formData.subject}
          onChange={(value) => setFormData({ ...formData, subject: value })}
          options={subjectOptions}
          placeholder="Select subject"
        />

        <Select
          label="Batch"
          value={formData.batchId}
          onChange={(value) => setFormData({ ...formData, batchId: value })}
          options={batchOptions}
          placeholder="Select batch"
        />

        <Input
          label="Total Marks"
          type="number"
          value={formData.totalMarks}
          onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
          min="1"
          required
        />

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
            Test Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0056D2]/30"
            style={{ background: 'var(--bg-section)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
            required
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={createMutation.isPending} className="flex-1">
            Create Test
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Enter Marks Modal
function EnterMarksModal({
  isOpen,
  onClose,
  test,
}: {
  isOpen: boolean;
  onClose: () => void;
  test: Test;
}) {
  const [marks, setMarks] = useState<Record<string, number>>({});

  const queryClient = useQueryClient();

  const batchId = typeof test.batchId === 'object' ? test.batchId._id : test.batchId;

  // Fetch students for the test batch
  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['students', batchId],
    queryFn: () => api.getStudents({ batch: batchId }),
    enabled: isOpen,
  });

  // Fetch existing marks
  const { data: existingMarks } = useQuery({
    queryKey: ['test-results', test._id],
    queryFn: () => api.getTestResults(test._id),
    enabled: isOpen,
  });

  // Initialize marks from existing data
  useEffect(() => {
    if ((existingMarks as any)?.data?.marks) {
      const marksMap: Record<string, number> = {};
      (existingMarks as any).data.marks.forEach((mark: any) => {
        const studentId = typeof mark.studentId === 'object' ? mark.studentId._id : mark.studentId;
        marksMap[studentId] = mark.marksObtained;
      });
      setMarks(marksMap);
    }
  }, [existingMarks]);

  const saveMutation = useMutation({
    mutationFn: (marksArray: { studentId: string; marksObtained: number }[]) =>
      api.enterMarks(test._id, marksArray),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['test-results'] });
      onClose();
    },
  });

  const students: Student[] = (studentsData as any)?.data || [];

  const handleSave = () => {
    const marksArray = Object.entries(marks).map(([studentId, marksObtained]) => ({
      studentId,
      marksObtained,
    }));
    saveMutation.mutate(marksArray);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Enter Marks - ${test.name}`} size="lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>Total Marks: {test.totalMarks}</span>
          <span>Students: {students.length}</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto space-y-3">
            {students.map((student) => (
              <div
                key={student._id}
                className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-black/50"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {student.name}
                  </p>
                </div>
                <input
                  type="number"
                  min="0"
                  max={test.totalMarks}
                  value={marks[student._id] ?? ''}
                  onChange={(e) =>
                    setMarks({ ...marks, [student._id]: parseInt(e.target.value) || 0 })
                  }
                  className="w-24 px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-200 dark:border-gray-800 text-center"
                  placeholder="0"
                />
                <span className="text-gray-400">/ {test.totalMarks}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={saveMutation.isPending} className="flex-1">
            Save Marks
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// Results Modal
function ResultsModal({
  isOpen,
  onClose,
  test,
}: {
  isOpen: boolean;
  onClose: () => void;
  test: Test;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ['test-results', test._id],
    queryFn: () => api.getTestResults(test._id),
    enabled: isOpen,
  });

  const results = (data as any)?.data;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Results - ${test.name}`} size="lg">
      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : results ? (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 text-center">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-black/50">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {results.stats.total}
              </p>
              <p className="text-xs text-gray-500">Students</p>
            </div>
            <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20">
              <p className="text-2xl font-bold text-green-600">
                {results.stats.highest}
              </p>
              <p className="text-xs text-gray-500">Highest</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20">
              <p className="text-2xl font-bold text-blue-600">
                {results.stats.average}
              </p>
              <p className="text-xs text-gray-500">Average</p>
            </div>
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
              <p className="text-2xl font-bold text-red-600">
                {results.stats.lowest}
              </p>
              <p className="text-xs text-gray-500">Lowest</p>
            </div>
          </div>

          {/* Results List */}
          <div className="max-h-80 overflow-y-auto space-y-2">
            {results.marks.map((mark: any) => (
              <div
                key={mark._id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-black/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${mark.rank === 1 ? 'bg-amber-100 text-amber-700' : ''}
                      ${mark.rank === 2 ? 'bg-gray-200 text-gray-700' : ''}
                      ${mark.rank === 3 ? 'bg-orange-100 text-orange-700' : ''}
                      ${mark.rank > 3 ? 'bg-gray-100 text-gray-600' : ''}
                    `}
                  >
                    {mark.rank}
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {typeof mark.studentId === 'object' ? mark.studentId.name : 'Unknown'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {mark.marksObtained}/{test.totalMarks}
                  </p>
                  <p className="text-xs text-gray-500">
                    {Math.round((mark.marksObtained / test.totalMarks) * 100)}%
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Button variant="ghost" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      ) : (
        <p className="text-center text-gray-500 py-8">No results available</p>
      )}
    </Modal>
  );
}
