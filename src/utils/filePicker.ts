import { FilePicker } from '@capawesome/capacitor-file-picker';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export const pickImage = async (): Promise<File | null> => {
  if (Capacitor.isNativePlatform()) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt
      });
      if (image.webPath) {
        const response = await fetch(image.webPath);
        const blob = await response.blob();
        return new File([blob], `image_${Date.now()}.${image.format}`, { type: `image/${image.format}` });
      }
    } catch (e) {
      console.error('Camera error', e);
      return null;
    }
  } else {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e: any) => {
        resolve(e.target.files?.[0] || null);
      };
      input.click();
    });
  }
  return null;
}

export const pickFiles = async (multiple = false, accept?: string): Promise<File[]> => {
  if (Capacitor.isNativePlatform()) {
    try {
      const result = await FilePicker.pickFiles({
        limit: multiple ? 0 : 1,
        readData: false,
      });
      
      const files: File[] = [];
      for (const file of result.files) {
         if (file.path) {
             const webPath = Capacitor.convertFileSrc(file.path);
             const response = await fetch(webPath);
             const blob = await response.blob();
             files.push(new File([blob], file.name, { type: file.mimeType }));
         } else if (file.data) {
             const base64Data = file.data;
             const byteCharacters = atob(base64Data);
             const byteNumbers = new Array(byteCharacters.length);
             for (let i = 0; i < byteCharacters.length; i++) {
                 byteNumbers[i] = byteCharacters.charCodeAt(i);
             }
             const byteArray = new Uint8Array(byteNumbers);
             const blob = new Blob([byteArray], { type: file.mimeType });
             files.push(new File([blob], file.name, { type: file.mimeType }));
         } else if (file.blob) {
             files.push(new File([file.blob], file.name, { type: file.mimeType }));
         }
      }
      return files;
    } catch (e) {
      console.error('FilePicker error', e);
      return [];
    }
  } else {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = multiple;
      if (accept) input.accept = accept;
      input.onchange = (e: any) => {
        resolve(e.target.files ? Array.from(e.target.files) : []);
      };
      input.click();
    });
  }
}
