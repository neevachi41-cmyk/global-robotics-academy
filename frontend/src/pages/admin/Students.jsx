import React, { useEffect, useState } from 'react';
import { programsAPI, studentAPI } from '../../services/api';
import { ALL_COURSES } from '../../data/courseDetails';
import { useToast } from '../../components/ToastProvider.jsx';
import './shared.css';

const Students = () => {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [catalog, setCatalog] = useState(ALL_COURSES);
  const [loading, setLoading] = useState(true);
  const [assignModalStudent, setAssignModalStudent] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [assignPct, setAssignPct] = useState(0);
  const [assignNotes, setAssignNotes] = useState('');

  useEffect(() => {
    loadStudents();
    programsAPI
      .getAll()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const merged = res.data.map((p) => ({
            slug: p.slug || String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            title: p.name || p.title,
            badge: p.badge || 'Course',
            category: p.category || 'Robotics',
            price: p.price || '',
            duration: p.duration || '',
            totalPhases: Array.isArray(p.phases) && p.phases.length > 0 ? p.phases.length : 4,
          }));
          setCatalog(merged);
        }
      })
      .catch(() => {});
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await studentAPI.getAllStudents();
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error loading student accounts.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssign = (student) => {
    setAssignModalStudent(student);
    setSelectedSlug(catalog[0]?.slug || '');
    setAssignPct(0);
    setAssignNotes('');
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModalStudent || !selectedSlug) return;
    const match = catalog.find((c) => c.slug === selectedSlug);
    if (!match) return;

    try {
      const res = await studentAPI.assignCourse(assignModalStudent._id, {
        programSlug: match.slug,
        title: match.title,
        badge: match.badge || 'Course',
        category: match.category || 'Robotics',
        price: match.price || '',
        duration: match.duration || '',
        totalPhases: match.totalPhases || 4,
        completionPercent: Number(assignPct) || 0,
        notes: assignNotes,
      });
      setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      setAssignModalStudent(null);
      toast.success(`Assigned "${match.title}" to ${assignModalStudent.name}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not assign course.');
    }
  };

  const handleUpdateCoursePct = async (studentId, course, nextPct) => {
    try {
      const res = await studentAPI.updateStudentCourse(studentId, course._id, {
        completionPercent: Number(nextPct),
      });
      setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      toast.success(`Updated ${course.title} completion to ${nextPct}%`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update progress.');
    }
  };

  const handleRemoveCourse = async (studentId, courseId) => {
    if (!window.confirm('Remove this purchased course from the student profile?')) return;
    try {
      const res = await studentAPI.removeStudentCourse(studentId, courseId);
      setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      toast.success('Course removed from student.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove course.');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Delete this student account permanently?')) return;
    try {
      await studentAPI.deleteStudent(studentId);
      setStudents((prev) => prev.filter((s) => s._id !== studentId));
      toast.success('Student account deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading student accounts...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h2>Students, Purchased Courses &amp; Progress</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            Assign purchased courses and update each student&apos;s completion percentage shown on their profile.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadStudents}>
          🔄 Refresh
        </button>
      </div>

      {students.length === 0 ? (
        <div
          style={{
            padding: '40px 24px',
            textAlign: 'center',
            background: '#f8fafc',
            borderRadius: '14px',
            border: '1px dashed #cbd5e1',
            color: '#475569',
          }}
        >
          No student accounts registered yet. Students who sign up on <strong>/signup</strong> will appear here.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '18px' }}>
          {students.map((student) => {
            const courses = Array.isArray(student.purchasedCourses) ? student.purchasedCourses : [];
            return (
              <div
                key={student._id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '14px',
                  padding: '20px 24px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingBottom: '14px',
                    borderBottom: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 4px', color: '#0f172a' }}>
                      {student.name}{' '}
                      <span
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          color: '#0369a1',
                          background: '#e0f2fe',
                          padding: '2px 10px',
                          borderRadius: '999px',
                          marginLeft: '8px',
                        }}
                      >
                        Overall: {student.overallCompletion || 0}%
                      </span>
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
                      {student.email}
                      {student.phone ? ` · ${student.phone}` : ''}
                      {student.city ? ` · ${student.city}` : ''}
                      {student.school ? ` · ${student.school}` : ''}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleOpenAssign(student)}
                    >
                      ➕ Assign Purchased Course
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDeleteStudent(student._id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>

                {courses.length === 0 ? (
                  <p style={{ margin: '14px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                    No purchased courses assigned yet.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
                    {courses.map((course) => (
                      <div
                        key={course._id || course.programSlug}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '12px',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div>
                          <strong style={{ color: '#0f172a' }}>{course.title}</strong>
                          <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                            ({course.status} · {course.completionPercent || 0}%)
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <label
                            htmlFor={`stu-pct-${student._id}-${course._id || course.programSlug}`}
                            style={{ fontSize: '0.82rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            Completion %:
                            <input
                              id={`stu-pct-${student._id}-${course._id || course.programSlug}`}
                              name="completionPercent"
                              type="number"
                              min={0}
                              max={100}
                              defaultValue={course.completionPercent || 0}
                              onBlur={(e) => {
                                const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                                if (val !== course.completionPercent) {
                                  handleUpdateCoursePct(student._id, course, val);
                                }
                              }}
                              style={{ width: '74px', padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            />
                          </label>
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => handleUpdateCoursePct(student._id, course, 100)}
                          >
                            ✅ 100%
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleRemoveCourse(student._id, course._id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {assignModalStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Assign Course to {assignModalStudent.name}</h3>
              <button className="modal-close" onClick={() => setAssignModalStudent(null)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleAssignSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="stu-assign-course">Course *</label>
                <select
                  id="stu-assign-course"
                  name="programSlug"
                  autoComplete="off"
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  required
                >
                  {catalog.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.title} ({c.badge})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="stu-assign-pct">Initial Completion % (0–100)</label>
                <input
                  id="stu-assign-pct"
                  name="completionPercent"
                  type="number"
                  min={0}
                  max={100}
                  value={assignPct}
                  onChange={(e) => setAssignPct(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="stu-assign-notes">Mentor / Enrollment Note (Optional)</label>
                <input
                  id="stu-assign-notes"
                  name="notes"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g., Weekend Batch B, Kit dispatched"
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setAssignModalStudent(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Assign Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
