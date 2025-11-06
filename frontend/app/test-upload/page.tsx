'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';

export default function UploadTest() {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      
      // Create FormData
      const formData = new FormData();
      fileArray.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('upload_type', 'auto');

      // Upload files directly
      const response = await fetch('http://localhost:8000/upload-csv', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Upload result:', result);
        alert(`Successfully uploaded ${fileArray.length} file(s)!`);
      } else {
        const error = await response.text();
        console.error('Upload failed:', error);
        alert('Upload failed: ' + error);
      }
      
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed: ' + error);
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

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Upload Test</h1>
      <Button 
        onClick={triggerFileUpload} 
        disabled={isUploading}
        className="bg-primary hover:bg-primary/90"
      >
        {isUploading ? 'Uploading...' : 'Test Upload CSV'}
      </Button>
      
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".csv"
        onChange={handleFileUpload}
        className="hidden"
      />
      
      <p className="mt-4 text-sm text-muted-foreground">
        Check the browser console for debug messages.
      </p>
    </div>
  );
}
