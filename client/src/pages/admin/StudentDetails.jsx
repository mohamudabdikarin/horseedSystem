import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import { FaTrash, FaUserGraduate, FaExclamationTriangle, FaEdit, FaPlus, FaKey, FaCopy, FaCheck, FaFileAlt, FaDownload } from 'react-icons/fa';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { ArrowLeft, GraduationCap, BookOpen, Shield, Trash2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';

const StudentDetailPageRedesigned = () => {
  const { id: studentId } = useParams();
  const navigate = useNavigate();
  const api = useApi();

  // State
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  // Dialog States
  const [showAddGradeDialog, setShowAddGradeDialog] = useState(false);
  const [showEditGradeDialog, setShowEditGradeDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState(null);

  // Form States
  const [editForm, setEditForm] = useState({});
  const [gradeForm, setGradeForm] = useState({ courseId: '', mark: '' });
  const [editGradeForm, setEditGradeForm] = useState({ gradeId: '', mark: '', courseName: '', courseCode: '' });
  const [statusForm, setStatusForm] = useState({});
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [passwordCopied, setPasswordCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [viewTranscriptLoading, setViewTranscriptLoading] = useState(false);
  const [downloadTranscriptLoading, setDownloadTranscriptLoading] = useState(false);

  // Fetch Data
  const fetchStudentData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [studentRes, deptsRes] = await Promise.all([
        api.get(`/students/${studentId}`),
        api.get('/departments')
      ]);
      
      setStudent(studentRes.data);
      setDepartments(deptsRes.data);
      
      // Initialize forms
      setEditForm({
        name: studentRes.data.name,
        email: studentRes.data.email || '',
        phone: studentRes.data.phone || '',
        gender: studentRes.data.gender || '',
        batch: studentRes.data.batch,
        departmentId: studentRes.data.department._id,
        address: studentRes.data.address || ''
      });
      
      setStatusForm({
        studentId: studentRes.data.studentId,
        status: studentRes.data.status,
        graduationDate: studentRes.data.graduationDate ? new Date(studentRes.data.graduationDate).toISOString().split('T')[0] : ''
      });

      // Fetch courses and grades
      const [coursesRes, gradesRes] = await Promise.all([
        api.get(`/courses?departmentId=${studentRes.data.department._id}`),
        api.get(`/grades/${studentId}`)
      ]);
      
      setGrades(gradesRes.data);
      const gradedCourseIds = new Set(gradesRes.data.map(g => g.course._id));
      const availableCourses = coursesRes.data.filter(c => !gradedCourseIds.has(c._id));
      setCourses(availableCourses);
      
      if (availableCourses.length > 0) {
        setGradeForm(prev => ({ ...prev, courseId: availableCourses[0]._id }));
      }
    } catch (err) {
      toast.error('Failed to fetch student data');
    } finally {
      setIsLoading(false);
    }
  }, [api, studentId]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);



  // Copy password to clipboard
  const copyPassword = () => {
    navigator.clipboard.writeText(generatedPassword);
    setPasswordCopied(true);
    setTimeout(() => setPasswordCopied(false), 2000);
    toast.success('Password copied to clipboard!');
  };

  // Handlers
  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/students/${student._id}`, editForm);
      toast.success('Student information updated!');
      fetchStudentData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleAddGrade = async (e) => {
    e.preventDefault();
    try {
      await api.post('/grades', {
        studentId: student._id,
        courseId: gradeForm.courseId,
        mark: Number(gradeForm.mark)
      });
      toast.success('Grade added successfully!');
      setShowAddGradeDialog(false);
      setGradeForm({ courseId: '', mark: '' });
      fetchStudentData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add grade');
    }
  };

  const handleEditGrade = (grade) => {
    setEditGradeForm({
      gradeId: grade._id,
      mark: grade.mark,
      courseName: grade.course.name,
      courseCode: grade.course.code
    });
    setShowEditGradeDialog(true);
  };

  const handleUpdateGrade = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/grades/${editGradeForm.gradeId}`, {
        mark: Number(editGradeForm.mark)
      });
      toast.success('Grade updated successfully!');
      setShowEditGradeDialog(false);
      fetchStudentData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update grade');
    }
  };

  const handleDeleteGrade = async (gradeId) => {
    try {
      await api.delete(`/grades/${gradeId}`);
      toast.success('Grade deleted!');
      fetchStudentData();
    } catch (err) {
      toast.error('Failed to delete grade');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    
    // Check if graduating without grades
    if (statusForm.status === 'Graduated' && grades.length === 0) {
      toast.error('Cannot graduate student without grades');
      return;
    }
    
    // Show confirmation if removing certificate
    if (student.status === 'Graduated' && statusForm.status !== 'Graduated' && student.certificateCode) {
      setPendingStatusUpdate(statusForm);
      setShowStatusDialog(true);
      return;
    }
    
    await performStatusUpdate(statusForm);
  };

  const performStatusUpdate = async (data) => {
    try {
      await api.put(`/students/${student._id}`, {
        status: data.status,
        studentId: data.studentId,
        graduationDate: data.status === 'Graduated' ? data.graduationDate : null
      });
      
      const message = data.status === 'Graduated' && student.status !== 'Graduated'
        ? 'Certificate code generated!'
        : data.status !== 'Graduated' && student.status === 'Graduated'
        ? 'Certificate code removed!'
        : 'Status updated!';
      
      toast.success(message);
      fetchStudentData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleGeneratePassword = async () => {
    try {
      const response = await api.put(`/students/${student._id}/generate-password`);
      setGeneratedPassword(response.data.password);
      setShowPassword(false);
      toast.success('New password generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate password');
      setGeneratedPassword('');
    }
  };

  const confirmDeleteStudent = async () => {
    try {
      await api.delete(`/students/${student._id}`);
      toast.success('Student deleted');
      navigate('/admin/students');
    } catch (err) {
      toast.error('Failed to delete student');
    }
  };

  const handleViewTranscript = async () => {
    if (grades.length === 0) {
      toast.error('No grades available to generate transcript');
      return;
    }

    try {
      setViewTranscriptLoading(true);
      
      // First, try to get the PDF
      const response = await api.get(`/verify/transcript/${student.studentId}`, {
        responseType: 'blob',
        timeout: 30000 // 30 second timeout
      });
      
      // Check if we actually got a PDF
      if (response.data.size === 0) {
        throw new Error('Empty PDF received');
      }
      
      // Create blob URL and try to open in new tab
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Try to open in new tab
      const newWindow = window.open(url, '_blank');
      
      // Check if pop-up was blocked
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        // Pop-up blocked, fallback to download
        window.URL.revokeObjectURL(url);
        
        // Create download link as fallback
        const link = document.createElement('a');
        link.href = url;
        link.download = `transcript_${student.studentId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Pop-up blocked. Transcript downloaded instead.');
      } else {
        // Successfully opened in new tab
        toast.success('Transcript opened in new tab');
        
        // Clean up the blob URL after a delay
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);
      }
      
    } catch (err) {
      console.error('Transcript view error:', err);
      
      // More specific error messages
      if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
        toast.error('Transcript generation is taking too long. Please try again.');
      } else if (err.response?.status === 404) {
        toast.error('Transcript not found. Student may not have grades yet.');
      } else if (err.response?.status === 500) {
        toast.error('Server error generating transcript. Please try again later.');
      } else {
        toast.error(err.response?.data?.message || 'Failed to generate transcript');
      }
    } finally {
      setViewTranscriptLoading(false);
    }
  };

  const handleDownloadTranscript = async () => {
    if (grades.length === 0) {
      toast.error('No grades available to generate transcript');
      return;
    }

    try {
      setDownloadTranscriptLoading(true);
      const response = await api.get(`/verify/transcript/${student.studentId}`, {
        responseType: 'blob'
      });
      
      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transcript_${student.studentId}_${student.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Transcript downloaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download transcript');
    } finally {
      setDownloadTranscriptLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-neutral-500">Loading student details...</p>
        </div>
      </div>
    );
  }

  if (!student) return <p className="p-6">Student not found.</p>;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/students')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Students
        </Button>
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-800">{student.name}</h1>
            <div className="flex flex-wrap gap-3 mt-3">
              <Badge variant="outline" className="font-mono">{student.studentId}</Badge>
              <Badge variant={
                student.status === 'Graduated' ? 'success' : 
                student.status === 'Active' ? 'default' : 'warning'
              }>
                {student.status}
              </Badge>
              {student.certificateCode && (
                <Badge variant="success" className="font-mono">
                  <GraduationCap className="w-3 h-3 mr-1" />
                  {student.certificateCode}
                </Badge>
              )}
            </div>
          </div>
          
          <Button variant="destructive" size="sm" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Student
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-transparent border-b border-neutral-200 rounded-none h-auto p-0">
          <TabsTrigger 
            value="info" 
            className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-neutral-600 bg-transparent border-b-2 border-transparent rounded-none data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none hover:text-neutral-800"
          >
            <FaEdit className="w-4 h-4" />
            <span>Info</span>
          </TabsTrigger>
          <TabsTrigger 
            value="grades" 
            className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-neutral-600 bg-transparent border-b-2 border-transparent rounded-none data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none hover:text-neutral-800"
          >
            <BookOpen className="w-4 h-4" />
            <span>Grades</span>
            <span className="text-xs">({grades.length})</span>
          </TabsTrigger>
          <TabsTrigger 
            value="transcript" 
            className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-neutral-600 bg-transparent border-b-2 border-transparent rounded-none data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none hover:text-neutral-800"
          >
            <FileText className="w-4 h-4" />
            <span>Transcript</span>
          </TabsTrigger>
          <TabsTrigger 
            value="status" 
            className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-neutral-600 bg-transparent border-b-2 border-transparent rounded-none data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none hover:text-neutral-800"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Status</span>
          </TabsTrigger>
          <TabsTrigger 
            value="access" 
            className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-neutral-600 bg-transparent border-b-2 border-transparent rounded-none data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none hover:text-neutral-800"
          >
            <Shield className="w-4 h-4" />
            <span>Access</span>
          </TabsTrigger>
        </TabsList>

        {/* Info Tab */}
        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Student Information</CardTitle>
              <CardDescription>Update student personal and academic details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateInfo} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <select
                      id="gender"
                      value={editForm.gender}
                      onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                      className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                      required
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="batch">Batch *</Label>
                    <Input
                      id="batch"
                      value={editForm.batch}
                      onChange={(e) => setEditForm({...editForm, batch: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <select
                      id="department"
                      value={editForm.departmentId}
                      onChange={(e) => setEditForm({...editForm, departmentId: e.target.value})}
                      className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                      required
                    >
                      {departments.map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <textarea
                    id="address"
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    className="flex min-h-[80px] w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit">
                    <FaEdit className="w-4 h-4 mr-2" />
                    Update Information
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Grades Tab */}
        <TabsContent value="grades">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Academic Grades</CardTitle>
                  <CardDescription>Manage student course grades</CardDescription>
                </div>
                <Dialog open={showAddGradeDialog} onOpenChange={setShowAddGradeDialog}>
                  <DialogTrigger asChild>
                    <Button disabled={courses.length === 0}>
                      <FaPlus className="w-4 h-4 mr-2" />
                      Add Grade
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Grade</DialogTitle>
                      <DialogDescription>Enter course and mark for the student</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddGrade} className="space-y-4">
                      <div className="space-y-2">
                        <Label>Course</Label>
                        <select
                          value={gradeForm.courseId}
                          onChange={(e) => setGradeForm({...gradeForm, courseId: e.target.value})}
                          className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                          required
                        >
                          {courses.map(course => (
                            <option key={course._id} value={course._id}>
                              {course.code} - {course.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Mark (0-100)</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={gradeForm.mark}
                          onChange={(e) => setGradeForm({...gradeForm, mark: e.target.value})}
                          required
                        />
                      </div>
                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setShowAddGradeDialog(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Add Grade</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {grades.length === 0 ? (
                <div className="text-center py-12 bg-neutral-50 rounded-lg">
                  <BookOpen className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                  <p className="text-neutral-500">No grades recorded yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {grades.map(grade => (
                    <div key={grade._id} className="flex items-center justify-between p-3 sm:p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                      <div className="flex-1">
                        <p className="font-semibold text-neutral-800 text-sm sm:text-base">{grade.course.name}</p>
                        <p className="text-xs sm:text-sm text-neutral-500 font-mono">{grade.course.code}</p>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span className="text-lg sm:text-2xl font-bold text-primary">{grade.mark}%</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditGrade(grade)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-1 sm:p-2"
                        >
                          <FaEdit className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteGrade(grade._id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 sm:p-2"
                        >
                          <FaTrash className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transcript Tab */}
        <TabsContent value="transcript">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Academic Transcript</CardTitle>
                  <CardDescription>View and download student's official transcript</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {grades.length === 0 ? (
                <div className="text-center py-12 bg-neutral-50 rounded-lg">
                  <FaFileAlt className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                  <p className="text-neutral-500 mb-2">No transcript available</p>
                  <p className="text-sm text-neutral-400">Add grades to generate a transcript</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Transcript Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                      <p className="text-xs text-neutral-500 mb-1">Total Courses</p>
                      <p className="text-2xl font-bold text-neutral-900">{grades.length}</p>
                    </div>
                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                      <p className="text-xs text-neutral-500 mb-1">Average Mark</p>
                      <p className="text-2xl font-bold text-neutral-900">
                        {Math.round(grades.reduce((sum, g) => sum + g.mark, 0) / grades.length)}%
                      </p>
                    </div>
                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                      <p className="text-xs text-neutral-500 mb-1">Department</p>
                      <p className="text-sm font-semibold text-neutral-900">{student.department.name}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button 
                      onClick={handleViewTranscript}
                      disabled={viewTranscriptLoading}
                      className="flex-1"
                      size="lg"
                    >
                      {viewTranscriptLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          Generating...
                        </>
                      ) : (
                        <>
                          <FaFileAlt className="w-4 h-4 mr-2" />
                          View Transcript
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={handleDownloadTranscript}
                      disabled={downloadTranscriptLoading}
                      variant="outline"
                      className="flex-1"
                      size="lg"
                    >
                      {downloadTranscriptLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent mr-2"></div>
                          Downloading...
                        </>
                      ) : (
                        <>
                          <FaDownload className="w-4 h-4 mr-2" />
                          Download PDF
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Status Tab */}
        <TabsContent value="status">
          <Card>
            <CardHeader>
              <CardTitle>Academic Status</CardTitle>
              <CardDescription>Manage graduation status and certificate</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateStatus} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Student ID</Label>
                    <Input
                      value={statusForm.studentId}
                      onChange={(e) => setStatusForm({...statusForm, studentId: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Status</Label>
                    <select
                      value={statusForm.status}
                      onChange={(e) => setStatusForm({...statusForm, status: e.target.value})}
                      className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Graduated" disabled={grades.length === 0}>
                        Graduated {grades.length === 0 ? '(Requires grades)' : ''}
                      </option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>

                  {statusForm.status === 'Graduated' && (
                    <div className="space-y-2 md:col-span-2">
                      <Label>Graduation Date</Label>
                      <Input
                        type="date"
                        value={statusForm.graduationDate}
                        onChange={(e) => setStatusForm({...statusForm, graduationDate: e.target.value})}
                        required
                      />
                    </div>
                  )}
                </div>

                {statusForm.status === 'Graduated' && grades.length === 0 && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800 font-medium flex items-center gap-2">
                      <FaExclamationTriangle />
                      Cannot graduate without grades. Please add grades first.
                    </p>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button type="submit" disabled={statusForm.status === 'Graduated' && grades.length === 0}>
                    <FaUserGraduate className="w-4 h-4 mr-2" />
                    Update Status
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access Tab */}
        <TabsContent value="access">
          <Card>
            <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-primary/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">Portal Access</CardTitle>
                  <CardDescription>Manage student login credentials</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Login Credentials Display */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Student ID Card */}
                <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-br from-white to-neutral-50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FaUserGraduate className="text-blue-600 text-lg" />
                    </div>
                    <Badge variant="outline" className="text-xs">Login ID</Badge>
                  </div>
                  <p className="text-xs text-neutral-500 mb-1 font-medium uppercase tracking-wide">Student ID</p>
                  <p className="text-2xl font-bold text-neutral-900 font-mono tracking-wider">{student.studentId}</p>
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-500/5 rounded-full"></div>
                </div>

                {/* Password Card */}
                <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-br from-white to-neutral-50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <FaKey className="text-purple-600 text-lg" />
                    </div>
                    <Badge variant="outline" className="text-xs">Auto-Generated</Badge>
                  </div>
                  <p className="text-xs text-neutral-500 mb-1 font-medium uppercase tracking-wide">Password</p>
                  <p className="text-lg font-semibold text-neutral-700">4-digit PIN</p>
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-purple-500/5 rounded-full"></div>
                </div>
              </div>

              {/* Info Banner */}
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-amber-700 text-xs font-bold">!</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-amber-900 font-medium mb-1">Password Management</p>
                  <p className="text-xs text-amber-700">
                    A password was automatically generated when this student was created. Click below to generate a new password if needed.
                  </p>
                </div>
              </div>

              {/* Generate Password Button */}
              <Button 
                onClick={handleGeneratePassword} 
                className="w-full h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all"
                size="lg"
              >
                <FaKey className="w-4 h-4 mr-2" />
                Generate New Password
              </Button>

              {/* Generated Password Display */}
              {generatedPassword && (
                <div className="mt-6 p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl animate-fade-in shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                      <FaCheck className="text-white text-sm" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-green-900">Password Generated Successfully!</p>
                      <p className="text-xs text-green-700">Share this with the student immediately</p>
                    </div>
                  </div>

                  {/* Password Display */}
                  <div className="bg-white rounded-lg p-4 border border-green-300 shadow-inner mb-4">
                    <Label className="text-xs text-neutral-600 mb-2 block">New Password</Label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={generatedPassword}
                          readOnly
                          className="font-mono text-3xl font-bold text-center bg-gradient-to-r from-neutral-50 to-white border-2 border-neutral-200 h-16 tracking-widest"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-700 transition-colors p-2 hover:bg-neutral-100 rounded-lg"
                        >
                          {showPassword ? <MdVisibilityOff className="text-2xl" /> : <MdVisibility className="text-2xl" />}
                        </button>
                      </div>
                      <Button 
                        onClick={copyPassword} 
                        variant="outline" 
                        size="lg"
                        className="h-16 px-6 border-2 hover:bg-green-50 hover:border-green-300"
                      >
                        {passwordCopied ? (
                          <>
                            <FaCheck className="text-green-600 text-lg" />
                            <span className="ml-2 text-green-600 font-semibold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <FaCopy className="text-lg" />
                            <span className="ml-2 font-semibold">Copy</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="bg-white/50 rounded-lg p-4 border border-green-200">
                    <p className="text-xs font-semibold text-green-900 mb-2">📋 Next Steps:</p>
                    <ul className="text-xs text-green-800 space-y-1">
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 font-bold">1.</span>
                        <span>Copy the password using the button above</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 font-bold">2.</span>
                        <span>Share it securely with the student (via email, SMS, or in person)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 font-bold">3.</span>
                        <span>Student can login at <code className="bg-green-100 px-1 py-0.5 rounded font-mono">/login</code> using their Student ID and this password</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Status Change Dialog */}
      <AlertDialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-700">
              <FaExclamationTriangle />
              Remove Certificate Code?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left space-y-2">
              <p>Changing status will permanently remove:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Certificate Code: <strong className="font-mono">{student?.certificateCode}</strong></li>
                <li>Graduation Date</li>
              </ul>
              <p className="text-orange-600 font-medium mt-3">Continue?</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingStatusUpdate) {
                  performStatusUpdate(pendingStatusUpdate);
                }
                setShowStatusDialog(false);
              }}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Yes, Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-700">
              <FaTrash />
              Delete Student Permanently?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left space-y-2">
              <p className="font-semibold text-red-600">WARNING: This cannot be undone!</p>
              <p>This will permanently delete:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Student: <strong>{student?.name}</strong></li>
                <li>All grades ({grades?.length || 0} grades)</li>
                <li>Certificate code (if issued)</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteStudent}
              className="bg-red-600 hover:bg-red-700"
            >
              Yes, Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Grade Dialog */}
      <Dialog open={showEditGradeDialog} onOpenChange={setShowEditGradeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Grade</DialogTitle>
            <DialogDescription>
              Update the mark for {editGradeForm.courseName} ({editGradeForm.courseCode})
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateGrade} className="space-y-4">
            <div className="space-y-2">
              <Label>Mark (0-100)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={editGradeForm.mark}
                onChange={(e) => setEditGradeForm({...editGradeForm, mark: e.target.value})}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditGradeDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">Update Grade</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDetailPageRedesigned;
