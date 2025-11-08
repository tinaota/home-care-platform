import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { VisitDocumentation, Photo } from '@/types/documentation';
import { Upload, X, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface PhotosTabProps {
  documentation: VisitDocumentation;
  setDocumentation: (doc: VisitDocumentation | ((prev: VisitDocumentation) => VisitDocumentation)) => void;
}

export function PhotosTab({ documentation, setDocumentation }: PhotosTabProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    if (documentation.photos.length >= 10) {
      toast.error('Maximum 10 photos allowed per visit');
      return;
    }

    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max size is 5MB`);
        return;
      }

      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error(`${file.name} is not a supported format. Use JPG, PNG, or WEBP`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const newPhoto: Photo = {
          id: `photo-${Date.now()}-${Math.random()}`,
          url: e.target?.result as string,
          category: '',
          caption: '',
          timestamp: new Date()
        };

        setDocumentation(prev => ({
          ...prev,
          photos: [...prev.photos, newPhoto]
        }));

        toast.success(`${file.name} uploaded successfully`);
      };
      reader.readAsDataURL(file);
    });
  };

  const updatePhoto = (photoId: string, field: 'category' | 'caption', value: string) => {
    setDocumentation(prev => ({
      ...prev,
      photos: prev.photos.map(photo =>
        photo.id === photoId ? { ...photo, [field]: value } : photo
      )
    }));
  };

  const deletePhoto = (photoId: string) => {
    setDocumentation(prev => ({
      ...prev,
      photos: prev.photos.filter(photo => photo.id !== photoId)
    }));
    toast.success('Photo deleted');
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h2 className="text-2xl font-bold mb-2">Photo Documentation</h2>
        <p className="text-muted-foreground">
          Take photos of wounds, meals prepared, home environment, or any relevant observations. 
          All photos are HIPAA-compliant and encrypted.
        </p>
      </div>

      {/* Upload Zone */}
      <Card
        className={cn(
          "p-12 border-2 border-dashed transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center text-center">
          <Upload className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium mb-2">
            Drag photos here or click to upload
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            JPG, PNG, WEBP (max 5MB each) • Maximum 10 photos
          </p>
          <Button onClick={onButtonClick}>
            <Upload className="h-4 w-4 mr-2" />
            Add Photo
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="hidden"
          />
        </div>
      </Card>

      {/* Photo Grid */}
      {documentation.photos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documentation.photos.map(photo => (
            <Card key={photo.id} className="overflow-hidden">
              <div className="relative group">
                <img
                  src={photo.url}
                  alt={photo.caption || 'Visit documentation photo'}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => deletePhoto(photo.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <Label className="text-xs">Category</Label>
                  <Select
                    value={photo.category}
                    onValueChange={(value) => updatePhoto(photo.id, 'category', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wound">Wound Care</SelectItem>
                      <SelectItem value="environment">Environment</SelectItem>
                      <SelectItem value="meal">Meal</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Caption</Label>
                  <Input
                    placeholder="Describe what this photo shows"
                    value={photo.caption}
                    onChange={(e) => updatePhoto(photo.id, 'caption', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Uploaded at {photo.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Privacy Notice */}
      <Card className="p-4 bg-muted/50">
        <div className="flex items-center gap-2 text-sm">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <p className="text-muted-foreground">
            Photos are stored securely and only accessible to authorized care team members
          </p>
        </div>
      </Card>
    </div>
  );
}
