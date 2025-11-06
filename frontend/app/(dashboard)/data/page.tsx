'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Calendar,
  Database,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  BarChart3,
  Filter,
  Search,
  Settings,
  TrendingUp,
  FileSpreadsheet,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import apiService from '@/lib/api/apiService';

interface UploadedFile {
  id: string;
  filename: string;
  upload_type: string;
  rows_count: number;
  columns_count: number;
  file_size: number;
  uploaded_at: string;
  status: 'processed' | 'processing' | 'error';
  preview_data?: any[];
  detection_confidence?: number;
  embedding_status?: 'pending' | 'processing' | 'complete';
  embedding_count?: number;
}

interface DataTable {
  id: string;
  name: string;
  type: string;
  row_count: number;
  last_updated: string;
  columns: string[];
  sample_data: any[];
}

export default function DataPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dataTables, setDataTables] = useState<DataTable[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load upload history
      const uploadHistory = await apiService.getUploadHistory();
      console.log('Upload history response:', uploadHistory);
      
      // Backend returns 'uploads' array, frontend expects 'files'
      const files = uploadHistory.uploads || uploadHistory.files || [];
      
      // Transform backend data to frontend format
      const transformedFiles = files.map((file: any) => ({
        id: file.id,
        filename: file.filename,
        upload_type: file.upload_type || 'auto',
        rows_count: file.row_count || file.rows || 0,
        columns_count: file.column_count || file.columns || 0,
        file_size: file.file_size || file.size || 0,
        uploaded_at: file.created_at || file.timestamp || new Date().toISOString(),
        status: file.status === 'completed' ? 'processed' : 'processing'
      }));
      
      setUploadedFiles(transformedFiles);
      
      // Load data summary to get table information
      const dataSummary = await apiService.getDataSummary();
      setDataTables(dataSummary.tables || []);
      
    } catch (error: any) {
      console.error('Failed to load data:', error);
      
      // Detect if backend is not running
      const isNetworkError = error.code === 'ERR_NETWORK' || error.message === 'Network Error';
      const isConnectionRefused = error.code === 'ECONNREFUSED';
      
      if (isNetworkError || isConnectionRefused) {
        addToast({
          type: 'error',
          title: 'Backend Server Not Running',
          description: 'Cannot connect to the backend server. Please start the backend using start-backend.bat or start-all.bat',
        });
      } else {
        addToast({
          type: 'error',
          title: 'Failed to load data',
          description: error.message || 'Could not load uploaded files and data tables.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const analyzeTable = async (tableId: string) => {
    try {
      const response = await fetch(`/api/data-analysis/${tableId}`);
      const data = await response.json();
      setAnalysisData(data);
      setShowAnalysis(true);
    } catch (error) {
      console.error('Analysis error:', error);
      addToast({
        type: 'error',
        title: 'Analysis Failed',
        description: 'Could not analyze the selected table.',
      });
    }
  };

  const exportTable = async (tableId: string) => {
    try {
      const response = await fetch(`/api/export-data/${tableId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      
      if (data.success) {
        // Create and download CSV file
        const blob = new Blob([data.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        addToast({
          type: 'success',
          title: 'Export Successful',
          description: `Exported ${data.rows_exported} rows to ${data.filename}`,
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      addToast({
        type: 'error',
        title: 'Export Failed',
        description: 'Could not export the table data.',
      });
    }
  };

  const checkDataQuality = async (tableId: string) => {
    try {
      const response = await fetch(`/api/data-quality-check/${tableId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      
      addToast({
        type: data.overall_status === 'good' ? 'success' : 'warning',
        title: 'Data Quality Check',
        description: `Overall status: ${data.overall_status}. Found ${data.quality_checks.length} columns checked.`,
      });
    } catch (error) {
      console.error('Quality check error:', error);
      addToast({
        type: 'error',
        title: 'Quality Check Failed',
        description: 'Could not perform data quality check.',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      processed: 'default',
      processing: 'secondary',
      error: 'destructive'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status}
      </Badge>
    );
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File upload triggered!', event.target.files);
    const files = event.target.files;
    if (!files || files.length === 0) {
      console.log('No files selected');
      return;
    }

    try {
      setIsUploading(true);
      console.log('Starting upload...');
      
      // Convert FileList to Array
      const fileArray = Array.from(files);
      console.log('Files to upload:', fileArray.map(f => f.name));
      
      // Show initial progress toast
      addToast({
        type: 'info',
        title: 'Uploading files...',
        description: `Processing ${fileArray.length} file(s). Please wait.`,
      });
      
      // Upload files
      const result = await apiService.uploadCSV(fileArray, 'auto');
      console.log('Upload result:', result);
      
      // Handle detailed success response
      if (result.success) {
        let successMessage = `Successfully uploaded ${fileArray.length} file(s)`;
        let details = '';
        
        if (result.file_results) {
          const successfulFiles = result.file_results.filter((f: any) => f.success).length;
          const totalRows = result.total_rows_inserted || 0;
          successMessage = `Upload completed: ${successfulFiles}/${fileArray.length} files successful`;
          details = `${totalRows} records inserted`;
        }
        
        addToast({
          type: 'success',
          title: 'Upload successful',
          description: `${successMessage}. ${details}`,
        });
      } else {
        throw new Error(result.message || 'Upload failed');
      }

      // Reload data to show new uploads
      await loadData();
      
    } catch (error: any) {
      console.error('Upload failed:', error);
      
      // Extract meaningful error message
      let errorMessage = 'Failed to upload files. Please try again.';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      }
      
      addToast({
        type: 'error',
        title: 'Upload failed',
        description: errorMessage,
      });
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileUpload = () => {
    console.log('Upload button clicked!');
    fileInputRef.current?.click();
  };

  const previewCSVFile = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          const previewRows = lines.slice(1, 6).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const row: any = {};
            headers.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            return row;
          });
          
          resolve({
            headers,
            previewRows,
            totalRows: lines.length - 1,
            fileSize: file.size,
            fileName: file.name
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const handleFileSelection = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      return;
    }

    const fileArray = Array.from(files);
    
    // Preview the first file
    try {
      const preview = await previewCSVFile(fileArray[0]);
      setPreviewData(preview);
      setPendingFiles(fileArray);
      setShowPreviewModal(true);
    } catch (error) {
      console.error('Error previewing file:', error);
      addToast({
        type: 'error',
        title: 'Preview failed',
        description: 'Could not preview the CSV file. Please check the file format.',
      });
    }
  };

  const confirmUpload = async () => {
    setShowPreviewModal(false);
    await handleFileUpload({ target: { files: pendingFiles } } as any);
    setPendingFiles([]);
    setPreviewData(null);
  };

  const handleViewFile = (file: UploadedFile) => {
    // Show file preview
    console.log('Viewing file:', file.filename);
    setPreviewFile(file);
  };

  const handleDownloadFile = async (file: UploadedFile) => {
    try {
      console.log('Downloading file:', file.filename);
      
      // Map upload_type to table name
      const tableMapping: { [key: string]: string } = {
        'orders': 'orders_new',
        'customers': 'customers_new', 
        'marketing_spend': 'marketing_spend',
        'inventory': 'inventory_new'
      };
      
      const tableName = tableMapping[file.upload_type];
      if (!tableName) {
        addToast({
          type: 'error',
          title: 'Download Failed',
          description: `Cannot download ${file.upload_type} data - table not found`,
        });
        return;
      }
      
      addToast({
        type: 'info',
        title: 'Download Started',
        description: `Exporting ${file.filename}...`,
      });
      
      const result = await apiService.exportTableData(tableName, 'csv');
      
      if (result.success) {
        // Create and download the CSV file
        const blob = new Blob([result.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.filename || `${file.upload_type}_export.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        addToast({
          type: 'success',
          title: 'Download Complete',
          description: `Successfully exported ${result.rows_exported} records`,
        });
      } else {
        throw new Error('Export failed');
      }
      
    } catch (error) {
      console.error('Download failed:', error);
      addToast({
        type: 'error',
        title: 'Download Failed',
        description: 'Failed to download the file. Please try again.',
      });
    }
  };

  const handleDeleteFile = async (file: UploadedFile) => {
    if (confirm(`Are you sure you want to delete ${file.filename}? This action cannot be undone.`)) {
      try {
        console.log('Deleting data:', file.upload_type);
        
        addToast({
          type: 'info',
          title: 'Deleting Data',
          description: `Removing ${file.filename}...`,
        });
        
        const result = await apiService.deleteFileById(file.id);
        
        addToast({
          type: 'success',
          title: 'Data Deleted',
          description: `Successfully deleted ${file.filename}`,
        });
        
        // Reload data to reflect changes
        await loadData();
        
      } catch (error) {
        console.error('Failed to delete data:', error);
        addToast({
          type: 'error',
          title: 'Delete Failed',
          description: 'Failed to delete the data. Please try again.',
        });
      }
    }
  };

  const handleClearAllData = async () => {
    if (confirm('Are you sure you want to clear ALL data? This will delete all uploaded files and data tables. This action cannot be undone.')) {
      try {
        addToast({
          type: 'info',
          title: 'Clearing All Data',
          description: 'Removing all data from the system...',
        });
        
        const result = await apiService.clearAllData();
        
        addToast({
          type: 'success',
          title: 'Data Cleared',
          description: `Successfully cleared ${result.total_rows_cleared} records from ${result.cleared_tables?.length || 0} tables`,
        });
        
        // Reload data to reflect changes
        await loadData();
        
      } catch (error) {
        console.error('Failed to clear all data:', error);
        addToast({
          type: 'error',
          title: 'Clear Failed',
          description: 'Failed to clear all data. Please try again.',
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)] px-6 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between pt-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Management</h1>
          <p className="text-muted-foreground">
            View and manage your uploaded data files and tables
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={triggerFileUpload} 
            disabled={isUploading}
            className="bg-primary hover:bg-primary/90"
          >
            <Upload className="h-4 w-4 mr-2" />
            {isUploading ? 'Uploading...' : 'Upload CSV'}
          </Button>
          <Button onClick={loadData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={handleClearAllData} 
            variant="outline" 
            size="sm"
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Data
          </Button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".csv"
        onChange={handleFileSelection}
        className="hidden"
      />

      {/* Uploaded Files Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Uploaded Files
          </CardTitle>
          <CardDescription>
            Files you've uploaded to the system ({uploadedFiles.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {uploadedFiles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No files uploaded yet</p>
              <p className="text-sm mb-4">Upload CSV files to start analyzing your data</p>
              <Button 
                onClick={triggerFileUpload} 
                disabled={isUploading}
                className="bg-primary hover:bg-primary/90"
              >
                <Upload className="h-4 w-4 mr-2" />
                {isUploading ? 'Uploading...' : 'Upload Your First CSV'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {uploadedFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(file.status)}
                      <div>
                        <h3 className="font-medium">{file.filename}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{file.rows_count.toLocaleString()} rows</span>
                          <span>{file.columns_count} columns</span>
                          <span>{formatFileSize(file.file_size)}</span>
                          <span>{formatDate(file.uploaded_at)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(file.status)}
                      
                      {/* Detection confidence badge */}
                      {file.detection_confidence && (
                        <Badge 
                          variant={file.detection_confidence > 0.8 ? "default" : "secondary"}
                          className="flex items-center gap-1"
                        >
                          <TrendingUp className="h-3 w-3" />
                          {(file.detection_confidence * 100).toFixed(0)}% match
                        </Badge>
                      )}
                      
                      <Badge variant="outline">{file.upload_type}</Badge>
                      
                      {/* Embedding status */}
                      {file.embedding_status && (
                        <Badge 
                          variant={file.embedding_status === 'complete' ? "default" : "secondary"}
                          className="flex items-center gap-1"
                        >
                          <Database className="h-3 w-3" />
                          {file.embedding_status === 'complete' 
                            ? `${file.embedding_count || 0} vectors` 
                            : 'Processing...'}
                        </Badge>
                      )}
                      
                      <Button variant="ghost" size="sm" onClick={() => handleViewFile(file)} title="View file details">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDownloadFile(file)} title="Download file">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteFile(file)} title="Delete file">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Tables Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Tables
          </CardTitle>
          <CardDescription>
            Processed data tables available for analysis ({dataTables.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dataTables.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No data tables available</p>
              <p className="text-sm">Upload files to create data tables for analysis</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dataTables.map((table) => (
                <motion.div
                  key={table.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium">{table.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{table.row_count.toLocaleString()} rows</span>
                        <span>{table.columns.length} columns</span>
                        <span>Updated {formatDate(table.last_updated)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{table.type}</Badge>
                      <Button 
                        variant={selectedTable === table.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedTable(selectedTable === table.id ? null : table.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        {selectedTable === table.id ? 'Hide' : 'View'} Data
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => analyzeTable(table.id)}
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Analyze
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportTable(table.id)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => checkDataQuality(table.id)}
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Quality Check
                      </Button>
                    </div>
                  </div>
                  
                  {/* Table Preview */}
                  {selectedTable === table.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="border rounded-lg overflow-x-auto">
                        <div className="min-w-full">
                          {/* Header */}
                          <div className="grid grid-cols-4 gap-2 p-3 bg-muted/30 border-b font-medium text-sm">
                            {table.columns.slice(0, 4).map((column) => (
                              <div key={column} className="truncate">{column}</div>
                            ))}
                          </div>
                          {/* Rows */}
                          {table.sample_data.slice(0, 5).map((row, index) => (
                            <div key={index} className="grid grid-cols-4 gap-2 p-3 border-b text-sm">
                              {table.columns.slice(0, 4).map((column) => (
                                <div key={column} className="truncate">
                                  {row[column] || '-'}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                        {table.sample_data.length > 5 && (
                          <div className="p-2 text-center text-sm text-muted-foreground border-t">
                            Showing first 5 rows of {table.row_count.toLocaleString()} total rows
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-4xl max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">File Preview: {previewFile.filename}</h3>
              <Button variant="ghost" size="sm" onClick={() => setPreviewFile(null)}>
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Rows:</span> {previewFile.rows_count.toLocaleString()}
                </div>
                <div>
                  <span className="font-medium">Columns:</span> {previewFile.columns_count}
                </div>
                <div>
                  <span className="font-medium">Size:</span> {formatFileSize(previewFile.file_size)}
                </div>
                <div>
                  <span className="font-medium">Uploaded:</span> {formatDate(previewFile.uploaded_at)}
                </div>
              </div>
              
              {previewFile.preview_data && previewFile.preview_data.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Preview Data:</h4>
                  <div className="border rounded-lg overflow-x-auto">
                    <div className="min-w-full">
                      {/* Header */}
                      <div className="grid grid-cols-4 gap-2 p-3 bg-muted/30 border-b font-medium text-sm">
                        {Object.keys(previewFile.preview_data[0] || {}).slice(0, 4).map((column) => (
                          <div key={column} className="truncate">{column}</div>
                        ))}
                      </div>
                      {/* Rows */}
                      {previewFile.preview_data.slice(0, 10).map((row, index) => (
                        <div key={index} className="grid grid-cols-4 gap-2 p-3 border-b text-sm">
                          {Object.keys(row).slice(0, 4).map((column) => (
                            <div key={column} className="truncate">
                              {row[column] || '-'}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Data Analysis Modal */}
      {showAnalysis && analysisData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Data Analysis: {analysisData.table_name}</h2>
              <Button variant="ghost" onClick={() => setShowAnalysis(false)}>
                ×
              </Button>
            </div>
            
            <div className="space-y-6">
              {/* Table Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="text-2xl font-bold">{(analysisData?.total_rows || 0).toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Rows</div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="text-2xl font-bold">{analysisData?.columns?.length || 0}</div>
                  <div className="text-sm text-muted-foreground">Columns</div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="text-2xl font-bold">{Object.keys(analysisData?.statistics || {}).length}</div>
                  <div className="text-sm text-muted-foreground">Numeric Columns</div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="text-2xl font-bold">{analysisData?.analysis_tools?.length || 0}</div>
                  <div className="text-sm text-muted-foreground">Available Tools</div>
                </div>
              </div>

              {/* Column Information */}
              <div>
                <h3 className="text-lg font-medium mb-3">Column Information</h3>
                <div className="border rounded-lg overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/30">
                      <tr>
                        <th className="p-3 text-left">Column Name</th>
                        <th className="p-3 text-left">Data Type</th>
                        <th className="p-3 text-left">Nullable</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(analysisData?.columns || []).map((col: any, index: number) => (
                        <tr key={index} className="border-b">
                          <td className="p-3 font-medium">{col.name}</td>
                          <td className="p-3 text-muted-foreground">{col.type}</td>
                          <td className="p-3">
                            <Badge variant={col.nullable ? "secondary" : "default"}>
                              {col.nullable ? "Yes" : "No"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Statistics */}
              {Object.keys(analysisData?.statistics || {}).length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Column Statistics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(analysisData?.statistics || {}).map(([column, stats]: [string, any]) => (
                      <div key={column} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-2">{column}</h4>
                        <div className="space-y-1 text-sm">
                          <div>Min: {stats.min}</div>
                          <div>Max: {stats.max}</div>
                          <div>Average: {stats.avg?.toFixed(2)}</div>
                          <div>Unique Values: {stats.unique_count}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample Data */}
              <div>
                <h3 className="text-lg font-medium mb-3">Sample Data</h3>
                <div className="border rounded-lg overflow-x-auto">
                  <div className="min-w-full">
                    {/* Header */}
                    <div className="grid grid-cols-4 gap-2 p-3 bg-muted/30 border-b font-medium text-sm">
                      {(analysisData?.columns || []).slice(0, 4).map((col: any) => (
                        <div key={col.name} className="truncate">{col.name}</div>
                      ))}
                    </div>
                    {/* Rows */}
                    {(analysisData?.sample_data || []).slice(0, 5).map((row: any, index: number) => (
                      <div key={index} className="grid grid-cols-4 gap-2 p-3 border-b text-sm">
                        {(analysisData?.columns || []).slice(0, 4).map((col: any) => (
                          <div key={col.name} className="truncate">
                            {row[col.name] || '-'}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Analysis Tools */}
              <div>
                <h3 className="text-lg font-medium mb-3">Available Analysis Tools</h3>
                <div className="flex flex-wrap gap-2">
                  {(analysisData?.analysis_tools || []).map((tool: string) => (
                    <Badge key={tool} variant="outline" className="px-3 py-1">
                      {tool.replace('_', ' ').toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSV Preview Modal */}
      {showPreviewModal && previewData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Preview CSV File</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {previewData.fileName} • {previewData.totalRows.toLocaleString()} rows • {formatFileSize(previewData.fileSize)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPreviewModal(false)}
                >
                  <X size={20} />
                </Button>
              </div>
            </div>
            
            <div className="p-6 overflow-auto max-h-[60vh]">
              <div className="mb-4">
                <h3 className="text-lg font-medium mb-2">Column Headers</h3>
                <div className="flex flex-wrap gap-2">
                  {previewData.headers.map((header: string, index: number) => (
                    <Badge key={index} variant="outline">
                      {header}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="text-lg font-medium mb-2">Data Preview (First 5 rows)</h3>
                <div className="border rounded-lg overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/30">
                      <tr>
                        {previewData.headers.map((header: string, index: number) => (
                          <th key={index} className="p-3 text-left text-sm font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.previewRows.map((row: any, rowIndex: number) => (
                        <tr key={rowIndex} className="border-b">
                          {previewData.headers.map((header: string, colIndex: number) => (
                            <td key={colIndex} className="p-3 text-sm">
                              {row[header] || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t bg-muted/20">
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowPreviewModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmUpload}
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading...' : 'Confirm Upload'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
