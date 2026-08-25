import { useWorkspace } from '../state/WorkspaceContext.jsx';
import { fileRecordToSource, uploadSourceFile } from '../services/api/fileApi.js';

export default function useSourceUpload() {
  const { state, dispatch } = useWorkspace();

  async function uploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    dispatch({ type: 'SOURCE_UPLOAD_STARTED', count: files.length });
    let uploadedCount = 0;

    for (const file of files) {
      try {
        const record = await uploadSourceFile(file);
        dispatch({ type: 'ADD_REAL_SOURCE', source: fileRecordToSource(record) });
        uploadedCount += 1;
      } catch (error) {
        dispatch({
          type: 'SOURCE_UPLOAD_FILE_FAILED',
          filename: file.name,
          error: error instanceof Error ? error.message : 'Upload failed.',
        });
      }
    }

    dispatch({ type: 'SOURCE_UPLOAD_FINISHED', uploadedCount, requestedCount: files.length });
  }

  return {
    uploadFiles,
    uploading: state.sourceUploadStatus === 'uploading',
  };
}
