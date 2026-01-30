import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Upload, Image, X, CheckCircle2, FileImage, AlertCircle, Camera } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DocumentUploadProps {
  label: string;
  documentType: 'aadhar' | 'driving-license';
  onFileUpload: (file: File | null) => void;
  uploadedFile: File | null;
  required?: boolean;
  helpText?: string;
}

export function DocumentUpload({
  label,
  documentType,
  onFileUpload,
  uploadedFile,
  required = false,
  helpText
}: DocumentUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxSize = 5 * 1024 * 1024; // 5MB
  const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!acceptedTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, WebP)');
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      toast.error('File size must be less than 5MB');
      return;
    }

    // Create preview
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onFileUpload(file);
    toast.success(`${label} uploaded successfully`);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemove = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onFileUpload(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const getDocumentIcon = () => {
    switch (documentType) {
      case 'aadhar':
        return <FileImage className="w-5 h-5 text-blue-500" />;
      case 'driving-license':
        return <Image className="w-5 h-5 text-green-500" />;
      default:
        return <Upload className="w-5 h-5" />;
    }
  };

  const getColorScheme = () => {
    switch (documentType) {
      case 'aadhar':
        return {
          primary: 'border-blue-400 bg-blue-50',
          secondary: 'text-blue-600',
          accent: 'bg-blue-500'
        };
      case 'driving-license':
        return {
          primary: 'border-green-400 bg-green-50',
          secondary: 'text-green-600',
          accent: 'bg-green-500'
        };
      default:
        return {
          primary: 'border-gray-400 bg-gray-50',
          secondary: 'text-gray-600',
          accent: 'bg-gray-500'
        };
    }
  };

  const colors = getColorScheme();

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        {getDocumentIcon()}
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleFileInputChange}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {!uploadedFile ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              className={`relative cursor-pointer transition-all duration-200 hover:shadow-md ${
                isDragOver ? `${colors.primary} shadow-md` : 'border-dashed border-2 hover:border-primary/50'
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onClick={openFileDialog}
            >
              <CardContent className="p-8 text-center">
                <motion.div
                  animate={{ scale: isDragOver ? 1.1 : 1 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className={`p-4 rounded-full ${colors.primary} border-2 border-dashed ${
                    isDragOver ? 'border-primary' : 'border-muted-foreground/30'
                  }`}>
                    {isDragOver ? (
                      <Upload className="w-8 h-8 text-primary animate-bounce" />
                    ) : (
                      getDocumentIcon()
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="font-medium">
                      {isDragOver ? 'Drop your document here' : 'Upload Document'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Drag & drop or click to browse
                    </div>
                    <div className="text-xs text-muted-foreground">
                      JPEG, PNG, WebP • Max 5MB
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" type="button">
                      <Camera className="w-4 h-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button variant="outline" size="sm" type="button">
                      <Upload className="w-4 h-4 mr-2" />
                      Choose File
                    </Button>
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="border-2 border-green-400 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-green-700 flex items-center gap-2">
                      <span className="truncate">{uploadedFile.name}</span>
                    </div>
                    <div className="text-sm text-green-600">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB • Uploaded successfully
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={openFileDialog}
                      type="button"
                      className="border-green-400 text-green-600 hover:bg-green-100"
                    >
                      Replace
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRemove}
                      type="button"
                      className="border-red-400 text-red-600 hover:bg-red-100"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Modal - Could be added later */}
      {previewUrl && (
        <div className="mt-2">
          <div className="w-full max-w-sm mx-auto">
            <img
              src={previewUrl}
              alt={`${label} preview`}
              className="w-full h-32 object-cover rounded-lg border"
            />
          </div>
        </div>
      )}

      {helpText && (
        <Alert>
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="text-xs">
            {helpText}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}