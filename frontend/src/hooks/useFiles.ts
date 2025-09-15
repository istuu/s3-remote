import { useState } from 'react';

export function useFiles() {
  const [files, setFiles] = useState<File[]>([]);
  // TODO: Add logic
  return { files, setFiles };
}
