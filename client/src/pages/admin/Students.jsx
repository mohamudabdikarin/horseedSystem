import React, { useState, useEffect, useMemo } from 'react';
import useApi from '../../hooks/useApi';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Card } from '../../components/ui/card';
import { UserPlus, ArrowRight, Search, Filter, Download, FileSpreadsheet, FileText, X, Upload } from 'lucide-react';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const StudentsPageEnhanced = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState(null);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // PDF Column Selection States
  const [showColumnDialog, setShowColumnDialog] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState({
    studentId: true,
    name: true,
    email: true,
    phone: true,
    gender: true,
    address: false,
    department: true,
    batch: true,
    status: true,
    certificateCode: false,
    graduationDate: false
  });
  const [customColumns, setCustomColumns] = useState([]);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnValue, setNewColumnValue] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    batch: '',
    departmentId: '',
    email: '',
    phone: '',
    gender: '',
    address: ''
  });
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const api = useApi();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [studentsRes, deptsRes] = await Promise.all([
        api.get('/students'),
        api.get('/departments')
      ]);
      setStudents(studentsRes.data);
      setDepartments(deptsRes.data);
      if (deptsRes.data.length > 0) {
        setFormData(prev => ({ ...prev, departmentId: deptsRes.data[0]._id }));
      }
      setError(null);
    } catch (err) {
      setError('Failed to fetch data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered and Searched Students
  const filteredStudents = useMemo(() => {
    return students
      .filter(student => {
        const matchesSearch = 
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.phone?.includes(searchTerm);

        const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
        const matchesDepartment = departmentFilter === 'All' || student.department?._id === departmentFilter;
        const matchesGender = genderFilter === 'All' || student.gender === genderFilter;

        return matchesSearch && matchesStatus && matchesDepartment && matchesGender;
      })
      .sort((a, b) => {
        // Extract numeric part from studentId (e.g., "0040" -> 40)
        const numA = parseInt(a.studentId, 10);
        const numB = parseInt(b.studentId, 10);
        return numA - numB; // Ascending order (1, 2, 3, ...)
      });
  }, [students, searchTerm, statusFilter, departmentFilter, genderFilter]);

  const clearForm = () => {
    setFormData({
      name: '',
      batch: '',
      departmentId: departments[0]?._id || '',
      email: '',
      phone: '',
      gender: '',
      address: ''
    });
    setFormError(null);
    setGeneratedPassword('');
    setShowPassword(false);
  };

  const handleOpenModal = () => {
    clearForm();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    if (!formData.departmentId) {
      setFormError('Please select a department.');
      return;
    }

    try {
      // Create student - password is auto-generated on backend
      const studentResponse = await api.post('/students', formData);
      const newStudent = studentResponse.data;

      // Get the auto-generated password from response
      if (newStudent.generatedPassword) {
        setGeneratedPassword(newStudent.generatedPassword);
        toast.success('Student added successfully!');
      } else {
        toast.success('Student added successfully!');
        setIsModalOpen(false);
      }
      
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create student.');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setDepartmentFilter('All');
    setGenderFilter('All');
  };

  // Export Functions
  const exportToExcel = () => {
    const exportData = filteredStudents.map(student => ({
      'Student ID': student.studentId,
      'Name': student.name,
      'Email': student.email || 'N/A',
      'Phone': student.phone || 'N/A',
      'Gender': student.gender || 'N/A',
      'Department': student.department?.name || 'N/A',
      'Batch': student.batch,
      'Status': student.status,
      'Certificate Code': student.certificateCode || 'N/A',
      'Graduation Date': student.graduationDate ? new Date(student.graduationDate).toLocaleDateString() : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `Students_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel file downloaded!');
  };

  const handlePDFExport = () => {
    setShowColumnDialog(true);
  };

  const toggleColumn = (column) => {
    setSelectedColumns(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  const selectAllColumns = () => {
    const allSelected = {};
    Object.keys(selectedColumns).forEach(key => {
      allSelected[key] = true;
    });
    setSelectedColumns(allSelected);
  };

  const deselectAllColumns = () => {
    const allDeselected = {};
    Object.keys(selectedColumns).forEach(key => {
      allDeselected[key] = false;
    });
    setSelectedColumns(allDeselected);
  };

  const addCustomColumn = () => {
    if (!newColumnName.trim()) {
      toast.error('Please enter a column name');
      return;
    }

    const columnId = `custom_${Date.now()}`;
    setCustomColumns(prev => [...prev, {
      id: columnId,
      name: newColumnName.trim(),
      value: newColumnValue.trim() || ''
    }]);
    setSelectedColumns(prev => ({
      ...prev,
      [columnId]: true
    }));
    setNewColumnName('');
    setNewColumnValue('');
    toast.success('Custom column added!');
  };

  const removeCustomColumn = (columnId) => {
    setCustomColumns(prev => prev.filter(col => col.id !== columnId));
    setSelectedColumns(prev => {
      const updated = { ...prev };
      delete updated[columnId];
      return updated;
    });
    toast.success('Custom column removed');
  };

  const exportToPDF = () => {
    try {
      // Check if at least one column is selected
      const hasSelectedColumns = Object.values(selectedColumns).some(val => val);
      if (!hasSelectedColumns) {
        toast.error('Please select at least one column to export');
        return;
      }

      const doc = new jsPDF();
      
      doc.setFontSize(18);
      doc.text('Horseed Academy - Students Report', 14, 22);
      doc.setFontSize(11);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
      doc.text(`Total Students: ${filteredStudents.length}`, 14, 36);

      // Add filter information if filters are active
      let yPos = 36;
      if (departmentFilter !== 'All') {
        const dept = departments.find(d => d._id === departmentFilter);
        yPos += 6;
        doc.text(`Department: ${dept?.name || 'N/A'}`, 14, yPos);
      }
      if (statusFilter !== 'All') {
        yPos += 6;
        doc.text(`Status: ${statusFilter}`, 14, yPos);
      }
      if (genderFilter !== 'All') {
        yPos += 6;
        doc.text(`Gender: ${genderFilter}`, 14, yPos);
      }

      // Build dynamic columns based on selection
      const columnMapping = {
        studentId: { header: 'ID', getValue: (s) => s.studentId },
        name: { header: 'Name', getValue: (s) => s.name },
        email: { header: 'Email', getValue: (s) => s.email || 'N/A' },
        phone: { header: 'Phone', getValue: (s) => s.phone || 'N/A' },
        gender: { header: 'Gender', getValue: (s) => s.gender || 'N/A' },
        address: { header: 'Address', getValue: (s) => s.address || 'N/A' },
        department: { header: 'Department', getValue: (s) => s.department?.name || 'N/A' },
        batch: { header: 'Batch', getValue: (s) => s.batch },
        status: { header: 'Status', getValue: (s) => s.status },
        certificateCode: { header: 'Certificate Code', getValue: (s) => s.certificateCode || 'N/A' },
        graduationDate: { header: 'Graduation Date', getValue: (s) => s.graduationDate ? new Date(s.graduationDate).toLocaleDateString() : 'N/A' }
      };

      // Add custom columns to mapping
      customColumns.forEach(col => {
        columnMapping[col.id] = {
          header: col.name,
          getValue: () => col.value
        };
      });

      const headers = [];
      const selectedColumnKeys = [];

      Object.keys(selectedColumns).forEach(key => {
        if (selectedColumns[key] && columnMapping[key]) {
          headers.push(columnMapping[key].header);
          selectedColumnKeys.push(key);
        }
      });

      const tableData = filteredStudents.map(student => 
        selectedColumnKeys.map(key => columnMapping[key].getValue(student))
      );

      doc.autoTable({
        startY: yPos + 6,
        head: [headers],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [39, 76, 119] },
        styles: { fontSize: 9 }
      });

      doc.save(`Students_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF file downloaded!');
      setShowColumnDialog(false);
    } catch (error) {
      console.error('PDF Export Error:', error);
      toast.error('Failed to generate PDF. Please try again.');
    }
  };

  const exportToCSV = () => {
    const exportData = filteredStudents.map(student => ({
      'Student ID': student.studentId,
      'Name': student.name,
      'Email': student.email || 'N/A',
      'Phone': student.phone || 'N/A',
      'Gender': student.gender || 'N/A',
      'Address': student.address || 'N/A',
      'Department': student.department?.name || 'N/A',
      'Batch': student.batch,
      'Status': student.status,
      'Certificate Code': student.certificateCode || 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Students_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('CSV file downloaded!');
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">Manage Students</h1>
            <p className="text-[15px] text-[#6B7280]">View and manage all registered students.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleOpenModal} size="sm" className="w-full sm:w-auto">
              <UserPlus className="w-4 h-4" />
              <span className="ml-2">Add New Student</span>
            </Button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <Card className="p-4">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <Input
                type="text"
                placeholder="Search by name, ID, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Toggle and Export Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2 flex-1 sm:flex-none"
                size="sm"
              >
                <Filter className="w-4 h-4" />
                Filters
                {(statusFilter !== 'All' || departmentFilter !== 'All' || genderFilter !== 'All') && (
                  <Badge variant="default" className="ml-1">Active</Badge>
                )}
              </Button>

              {/* Export Buttons - Responsive */}
              <div className="flex gap-2 flex-1 sm:flex-none">
                <Button variant="outline" onClick={exportToExcel} className="gap-2 flex-1 sm:flex-none" size="sm">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span className="hidden sm:inline">Excel</span>
                </Button>
                <Button variant="outline" onClick={handlePDFExport} className="gap-2 flex-1 sm:flex-none" size="sm">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">PDF</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-neutral-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="statusFilter" className="text-xs">Status</Label>
                  <select
                    id="statusFilter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Withdrawn">Withdrawn</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="departmentFilter" className="text-xs">Department</Label>
                  <select
                    id="departmentFilter"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                  >
                    <option value="All">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept._id} value={dept._id}>{dept.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="genderFilter" className="text-xs">Gender</Label>
                  <select
                    id="genderFilter"
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2">
                  <X className="w-4 h-4" />
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between text-sm text-neutral-600">
          <span>
            Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students
          </span>
        </div>
      </div>

      {/* Student List */}
      <Card>
        {isLoading && (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
            <p className="text-neutral-500">Loading students...</p>
          </div>
        )}
        {error && (
          <div className="p-6 text-center">
            <p className="text-error font-medium">{error}</p>
          </div>
        )}
        {!isLoading && !error && filteredStudents.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-neutral-500">No students found matching your criteria.</p>
          </div>
        )}
        {!isLoading && !error && filteredStudents.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Student ID</TableHead>
                    <TableHead className="min-w-[300px]">Name</TableHead>
                    <TableHead className="w-[80px]">Gender</TableHead>
                    <TableHead className="w-[150px]">Department</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student._id}>
                      <TableCell>
                        <span className="font-bold text-neutral-900 font-mono text-sm">{student.studentId}</span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <span className="font-semibold text-neutral-800 text-sm">{student.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-neutral-600 text-sm">{student.gender || 'N/A'}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-neutral-600 text-sm">{student.department?.name || 'N/A'}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          student.status === 'Graduated' ? 'success' : 
                          student.status === 'Active' ? 'default' : 
                          'warning'
                        }>
                          {student.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/admin/student/${student._id}`} className="gap-1">
                            Manage <ArrowRight className="w-3 h-3" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Table - Horizontal Scroll */}
            <div className="md:hidden overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-neutral-700 text-sm">Student ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-neutral-700 text-sm">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-neutral-700 text-sm">Department</th>
                    <th className="text-left py-3 px-4 font-semibold text-neutral-700 text-sm">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-neutral-700 text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id} className="border-b border-neutral-100 hover:bg-neutral-50">
                      <td className="py-3 px-4">
                        <span className="font-bold text-neutral-900 font-mono text-sm">{student.studentId}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-neutral-800 text-sm">{student.name}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-neutral-600 text-sm">{student.department?.name || 'N/A'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          student.status === 'Graduated' ? 'success' : 
                          student.status === 'Active' ? 'default' : 
                          'warning'
                        }>
                          {student.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/admin/student/${student._id}`} className="gap-1">
                            Manage <ArrowRight className="w-3 h-3" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>

      {/* Column Selection Dialog for PDF Export */}
      <Modal 
        isOpen={showColumnDialog} 
        onClose={() => setShowColumnDialog(false)} 
        title="Select Columns for PDF Export"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Choose which columns to include in the PDF report. Based on your current filters, 
            <strong> {filteredStudents.length} student(s)</strong> will be exported.
          </p>

          {/* Active Filters Summary */}
          {(departmentFilter !== 'All' || statusFilter !== 'All' || genderFilter !== 'All') && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-blue-900 mb-2">Active Filters:</p>
              <div className="flex flex-wrap gap-2">
                {departmentFilter !== 'All' && (
                  <Badge variant="default" className="text-xs">
                    Department: {departments.find(d => d._id === departmentFilter)?.name}
                  </Badge>
                )}
                {statusFilter !== 'All' && (
                  <Badge variant="default" className="text-xs">Status: {statusFilter}</Badge>
                )}
                {genderFilter !== 'All' && (
                  <Badge variant="default" className="text-xs">Gender: {genderFilter}</Badge>
                )}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={selectAllColumns}
              className="text-xs"
            >
              Select All
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={deselectAllColumns}
              className="text-xs"
            >
              Deselect All
            </Button>
          </div>

          {/* Column Checkboxes */}
          <div className="border border-neutral-200 rounded-lg p-4 max-h-[400px] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.keys(selectedColumns).map((column) => {
                const labels = {
                  studentId: 'Student ID',
                  name: 'Name',
                  email: 'Email',
                  phone: 'Phone',
                  gender: 'Gender',
                  address: 'Address',
                  department: 'Department',
                  batch: 'Batch',
                  status: 'Status',
                  certificateCode: 'Certificate Code',
                  graduationDate: 'Graduation Date'
                };

                // Check if it's a custom column
                const customCol = customColumns.find(col => col.id === column);
                const displayLabel = customCol ? customCol.name : labels[column];

                if (!displayLabel) return null;

                return (
                  <div 
                    key={column}
                    className="flex items-center gap-2 p-2 rounded hover:bg-neutral-50"
                  >
                    <label className="flex items-center gap-2 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedColumns[column]}
                        onChange={() => toggleColumn(column)}
                        className="w-4 h-4 text-primary border-neutral-300 rounded focus:ring-primary"
                      />
                      <span className="text-sm text-neutral-700">{displayLabel}</span>
                      {customCol && (
                        <Badge variant="outline" className="text-xs ml-1">Custom</Badge>
                      )}
                    </label>
                    {customCol && (
                      <button
                        type="button"
                        onClick={() => removeCustomColumn(column)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Remove custom column"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Custom Column Section */}
          <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
            <p className="text-sm font-semibold text-neutral-700 mb-3">Add Custom Column</p>
            <div className="space-y-3">
              <div>
                <Label htmlFor="customColumnName" className="text-xs">Column Name</Label>
                <Input
                  id="customColumnName"
                  type="text"
                  placeholder="e.g., School Name, Year"
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="customColumnValue" className="text-xs">Column Value (optional - same for all rows)</Label>
                <Input
                  id="customColumnValue"
                  type="text"
                  placeholder="e.g., Horseed Academy, 2024 (leave empty if not needed)"
                  value={newColumnValue}
                  onChange={(e) => setNewColumnValue(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCustomColumn}
                className="w-full"
              >
                Add Column
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setShowColumnDialog(false)}
            >
              Cancel
            </Button>
            <Button 
              type="button"
              onClick={exportToPDF}
              className="gap-2"
            >
              <FileText className="w-4 h-4" />
              Export PDF
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add New Student Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Student">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <p className="text-sm text-error">{formError}</p>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input 
                id="name"
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender *</Label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email"
                type="email" 
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input 
                id="phone"
                type="tel" 
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch">Batch *</Label>
              <Input 
                id="batch"
                type="text" 
                value={formData.batch} 
                onChange={(e) => setFormData({...formData, batch: e.target.value})} 
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department *</Label>
              <select 
                id="department"
                value={formData.departmentId} 
                onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
                required
              >
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <textarea
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="flex min-h-[80px] w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm"
              placeholder="Enter student address"
            />
          </div>

          {/* Password Section */}
          {generatedPassword && (
            <div className="space-y-3 pt-4 border-t border-neutral-200">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-green-900 mb-3">Generated Password:</p>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={generatedPassword}
                      readOnly
                      className="font-mono text-2xl font-bold text-center bg-white pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-700"
                    >
                      {showPassword ? <MdVisibilityOff className="text-xl" /> : <MdVisibility className="text-xl" />}
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPassword);
                      toast.success('Password copied!');
                    }}
                  >
                    Copy
                  </Button>
                </div>
                <p className="text-xs text-green-700 mt-2">
                  ⚠️ Save this password! Share it with the student.
                </p>
              </div>
            </div>
          )}
          
          <div className="pt-4 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setIsModalOpen(false);
                setGeneratedPassword('');
              }}
            >
              {generatedPassword ? 'Close' : 'Cancel'}
            </Button>
            {!generatedPassword && (
              <Button type="submit">
                Save Student
              </Button>
            )}
            {generatedPassword && (
              <Button 
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setGeneratedPassword('');
                  clearForm();
                }}
              >
                Done
              </Button>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentsPageEnhanced;
