import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import { FaUpload, FaDownload, FaCheckCircle, FaExclamationTriangle, FaFileExcel, FaFileCsv } from 'react-icons/fa';
import { ArrowLeft, Upload, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import * as XLSX from 'xlsx';

const BulkGradeImport = () => {
  const navigate = useNavigate();
  const api = useApi();
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [previewData, setPreviewData] = useState([]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
      if (!['csv', 'xlsx', 'xls'].includes(fileExtension)) {
        toast.error('Please upload a CSV or Excel file');
        return;
      }
      setFile(selectedFile);
      setResults(null);
      previewFile(selectedFile);
    }
  };

  const previewFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        setPreviewData(jsonData.slice(0, 5)); // Show first 5 rows
      } catch (error) {
        toast.error('Failed to preview file');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const parseFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          
          // Map to expected format
          const grades = jsonData.map(row => ({
            studentId: row.studentId || row.StudentID || row.student_id || '',
            courseCode: row.courseCode || row.CourseCode || row.course_code || '',
            mark: row.mark || row.Mark || row.grade || row.Grade || ''
          }));
          
          resolve(grades);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    setIsProcessing(true);
    try {
      const grades = await parseFile(file);
      
      if (grades.length === 0) {
        toast.error('No valid data found in file');
        setIsProcessing(false);
        return;
      }

      const response = await api.post('/grades/bulk-import', { grades });
      setResults(response.data);
      
      if (response.data.summary.failed === 0) {
        toast.success(`Successfully imported ${response.data.summary.successful} grades!`);
      } else {
        toast.warning(`Import completed with ${response.data.summary.failed} errors`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to import grades');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      { studentId: '0001', courseCode: 'CS101', mark: 85 },
      { studentId: '0002', courseCode: 'CS101', mark: 92 },
      { studentId: '0003', courseCode: 'MATH201', mark: 78 }
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Grades');
    XLSX.writeFile(workbook, 'grade_import_template.xlsx');
    toast.success('Template downloaded!');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/students')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Students
        </Button>
        
        <h1 className="text-3xl font-bold text-neutral-800">Bulk Grade Import</h1>
        <p className="text-neutral-500 mt-2">Upload CSV or Excel files to import multiple grades at once</p>
      </div>

      {/* Instructions Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            How to Use
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-neutral-800 mb-2">File Format Requirements:</h3>
              <ul className="text-sm text-neutral-600 space-y-1 list-disc list-inside">
                <li>CSV or Excel (.xlsx, .xls) format</li>
                <li>Must have columns: <code className="bg-neutral-100 px-1 rounded">studentId</code>, <code className="bg-neutral-100 px-1 rounded">courseCode</code>, <code className="bg-neutral-100 px-1 rounded">mark</code></li>
                <li>Student ID must match existing students</li>
                <li>Course code must match existing courses</li>
                <li>Mark must be between 0-100</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-neutral-800 mb-2">Import Behavior:</h3>
              <ul className="text-sm text-neutral-600 space-y-1 list-disc list-inside">
                <li>New grades will be created</li>
                <li>Existing grades will be updated</li>
                <li>Invalid rows will be skipped with error details</li>
                <li>Download the template for correct format</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-3 border-t">
            <Button onClick={downloadTemplate} variant="outline" size="sm">
              <FaDownload className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upload Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>Select a CSV or Excel file containing grade data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
              <p className="text-neutral-600 mb-2">
                {file ? (
                  <span className="font-semibold text-primary flex items-center justify-center gap-2">
                    {file.name.endsWith('.csv') ? <FaFileCsv /> : <FaFileExcel />}
                    {file.name}
                  </span>
                ) : (
                  'Click to select a file or drag and drop'
                )}
              </p>
              <p className="text-sm text-neutral-500">CSV, XLSX, or XLS files only</p>
            </label>
          </div>

          {previewData.length > 0 && (
            <div className="bg-neutral-50 rounded-lg p-4">
              <h3 className="font-semibold text-neutral-800 mb-3">Preview (First 5 rows)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left py-2 px-3 font-semibold">Student ID</th>
                      <th className="text-left py-2 px-3 font-semibold">Course Code</th>
                      <th className="text-left py-2 px-3 font-semibold">Mark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, idx) => (
                      <tr key={idx} className="border-b border-neutral-100">
                        <td className="py-2 px-3 font-mono">{row.studentId || row.StudentID || row.student_id || '-'}</td>
                        <td className="py-2 px-3 font-mono">{row.courseCode || row.CourseCode || row.course_code || '-'}</td>
                        <td className="py-2 px-3">{row.mark || row.Mark || row.grade || row.Grade || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Button 
            onClick={handleUpload} 
            disabled={!file || isProcessing}
            className="w-full"
            size="lg"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <FaUpload className="w-4 h-4 mr-2" />
                Import Grades
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results Card */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Import Results</CardTitle>
            <CardDescription>Summary of the import operation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-blue-700">{results.summary.total}</p>
                <p className="text-sm text-blue-600">Total Rows</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-green-700">{results.summary.successful}</p>
                <p className="text-sm text-green-600">Created</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-yellow-700">{results.summary.updated}</p>
                <p className="text-sm text-yellow-600">Updated</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-red-700">{results.summary.failed}</p>
                <p className="text-sm text-red-600">Failed</p>
              </div>
            </div>

            {/* Errors */}
            {results.results.errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                  <FaExclamationTriangle />
                  Errors ({results.results.errors.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {results.results.errors.map((error, idx) => (
                    <div key={idx} className="bg-white rounded p-3 text-sm">
                      <p className="font-semibold text-red-700">Row {error.row}</p>
                      <p className="text-neutral-600">
                        Student: <span className="font-mono">{error.studentId}</span> | 
                        Course: <span className="font-mono">{error.courseCode}</span>
                      </p>
                      <p className="text-red-600">{error.error}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Updated */}
            {results.results.skipped.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                  <FaExclamationTriangle />
                  Updated Grades ({results.results.skipped.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {results.results.skipped.map((item, idx) => (
                    <div key={idx} className="bg-white rounded p-3 text-sm">
                      <p className="text-neutral-600">
                        Row {item.row}: Student <span className="font-mono">{item.studentId}</span> | 
                        Course <span className="font-mono">{item.courseCode}</span>
                      </p>
                      <p className="text-yellow-700">{item.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Success */}
            {results.results.success.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                  <FaCheckCircle />
                  Successfully Created ({results.results.success.length})
                </h3>
                <p className="text-sm text-green-700">
                  {results.results.success.length} new grades were successfully added to the system.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BulkGradeImport;
