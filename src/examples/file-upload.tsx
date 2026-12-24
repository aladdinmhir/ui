import { FileUpload } from "@/components/ui/file-upload";

export default function FileUploadExample() {
  return (
    <FileUpload
      label="Photos"
      description="JPG or PNG, up to 10 MB each."
      name="photos"
      accept=".jpg,.jpeg,.png"
      maxMegabytes={10}
      multiple
    />
  );
}
