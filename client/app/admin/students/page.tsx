'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  MoreVertical,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Input, Card, Badge, Modal, Select, Table } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { formatDate, getInitials, getStatusColor } from '@/lib/utils';
import { Student, Batch } from '@/types';

export default function StudentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const queryClient = useQueryClient();

  // Fetch students
  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['students', searchQuery, selectedBatch],
    queryFn: () => api.getStudents({ search: searchQuery, batch: selectedBatch || undefined }),
  });

  // Fetch batches
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setDeleteConfirm(null);
    },
  });

  const students: Student[] = studentsData?.data || [];
  const batches: Batch[] = batchesData?.data || [];

  const batchOptions = [
    { value: '', label: 'All Batches' },
    ...batches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const columns = [
    {
      key: 'name',
      header: 'Student',
      render: (student: Student) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-700 to-orange-500 flex items-center justify-center text-white font-semibold text-sm">
            {getInitials(student.name)}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{student.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{student.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'batch',
      header: 'Batch',
      render: (student: Student) => (
        <Badge variant="primary">
          {typeof student.batchId === 'object' ? student.batchId.name : 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'phone',
      header: 'Contact',
      render: (student: Student) => (
        <span className="text-gray-600 dark:text-gray-400">
          {student.phone || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (student: Student) => (
        <Badge variant={student.status === 'active' ? 'success' : 'danger'}>
          {student.status}
        </Badge>
      ),
    },
    {
      key: 'enrolled',
      header: 'Enrolled',
      render: (student: Student) => (
        <span className="text-gray-600 dark:text-gray-400">
          {formatDate(student.enrollmentDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (student: Student) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(student)}
            className="p-2 rounded-lg text-gray-400 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteConfirm(student._id)}
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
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
            Students
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage your coaching students
          </p>
        </div>
        <Button onClick={() => { setEditingStudent(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4" />
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-5 h-5" />}
            />
          </div>
          <Select
            value={selectedBatch}
            onChange={setSelectedBatch}
            options={batchOptions}
            className="sm:w-48"
          />
        </div>
      </Card>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <Table
          data={students}
          columns={columns}
          keyExtractor={(student) => student._id}
          emptyMessage="No students found"
        />
      )}

      {/* Add/Edit Modal */}
      <StudentModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingStudent(null); }}
        student={editingStudent}
        batches={batches}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Student"
        size="sm"
      >
        <p className="text-gray-600 dark:text-gray-400">
          Are you sure you want to delete this student? This action cannot be undone.
        </p>
        <div className="flex gap-3 mt-6">
          <Button variant="ghost" onClick={() => setDeleteConfirm(null)} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
            isLoading={deleteMutation.isPending}
            className="flex-1"
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

// Student Form Modal Component
function StudentModal({
  isOpen,
  onClose,
  student,
  batches,
}: {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  batches: Batch[];
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    batchId: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createStudent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      onClose();
    },
    onError: (error: any) => {
      setErrors({ submit: error.message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      onClose();
    },
    onError: (error: any) => {
      setErrors({ submit: error.message });
    },
  });

  // Reset form when modal opens or student changes
  useEffect(() => {
    if (isOpen) {
      if (student) {
        setFormData({
          name: student.name,
          email: student.email,
          phone: student.phone || '',
          batchId: typeof student.batchId === 'object' ? student.batchId._id : student.batchId,
          notes: student.notes || '',
        });
      } else {
        setFormData({ name: '', email: '', phone: '', batchId: '', notes: '' });
      }
      setErrors({});
    }
  }, [isOpen, student]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.batchId) newErrors.batchId = 'Batch is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (student) {
      updateMutation.mutate({ id: student._id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const batchOptions = batches.map((b) => ({ value: b._id, label: b.name }));
  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={student ? 'Edit Student' : 'Add Student'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {errors.submit}
          </div>
        )}

        <Input
          label="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          required
        />

        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          error={errors.email}
          required
        />

        <Input
          label="Phone (Optional)"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />

        <Select
          label="Batch"
          value={formData.batchId}
          onChange={(value) => setFormData({ ...formData, batchId: value })}
          options={batchOptions}
          error={errors.batchId}
          placeholder="Select batch"
        />

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-transparent transition-all"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} className="flex-1">
            {student ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
