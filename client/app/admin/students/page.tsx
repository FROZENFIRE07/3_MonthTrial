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
  Users,
  TrendingUp,
  Calendar,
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

  const students: Student[] = (studentsData as any)?.data || [];
  const batches: Batch[] = (batchesData as any)?.data || [];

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Students
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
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

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl" style={{ background: 'var(--bg-section)' }}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Total Students</p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>{students.length}</p>
          <p className="text-xs mt-1" style={{ color: 'var(--success)' }}>
            <TrendingUp className="w-3 h-3 inline mr-0.5" />
            Growth
          </p>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'var(--bg-section)' }}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Active</p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {students.filter(s => s.status === 'active').length}
          </p>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'var(--bg-section)' }}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Batches</p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>{batches.length}</p>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'var(--bg-section)' }}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Inactive</p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {students.filter(s => s.status === 'inactive').length}
          </p>
        </div>
      </div>

      {/* Student Cards */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : students.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student, index) => (
            <motion.div
              key={student._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="premium-card p-5 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0056D2] to-[#3B82F6] flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {getInitials(student.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {student.name}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Admission: {formatDate(student.enrollmentDate)}
                    </p>
                  </div>
                </div>
                <Badge variant={student.status === 'active' ? 'success' : 'danger'}>
                  {student.status}
                </Badge>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-2.5 rounded-lg" style={{ background: 'var(--bg-section)' }}>
                  <p className="text-[0.625rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Grade
                  </p>
                  <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    {typeof student.batchId === 'object' ? student.batchId.name : 'N/A'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg" style={{ background: 'var(--bg-section)' }}>
                  <p className="text-[0.625rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Batch
                  </p>
                  <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    {typeof student.batchId === 'object' ? student.batchId.name : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Contact */}
              <div className="p-2.5 rounded-lg mb-4" style={{ background: 'var(--bg-section)' }}>
                <p className="text-[0.625rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Parent Contact
                </p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {student.phone || student.email}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(student)}
                  className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-medium transition-colors"
                  style={{ background: 'var(--bg-section)', color: 'var(--accent-primary)' }}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => setDeleteConfirm(student._id)}
                  className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-medium transition-colors text-red-500"
                  style={{ background: 'rgba(239, 68, 68, 0.06)' }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16" style={{ color: 'var(--text-muted)' }}>
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No students found</p>
          <p className="text-sm mt-1">Try adjusting your search or filters</p>
        </div>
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
        <p style={{ color: 'var(--text-secondary)' }}>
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
  const isLoadingMutation = createMutation.isPending || updateMutation.isPending;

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
          label="Email (Optional)"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
            style={{
              background: 'var(--bg-section)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
            }}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoadingMutation} className="flex-1">
            {student ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
