import React, { useEffect, useRef, useState, useCallback } from "react";
import { getFiles, uploadFile, deleteFile, renameFile } from "../services/api";

import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Snackbar,
  Alert,
  TableFooter,
  TablePagination,
  InputAdornment,
} from "@mui/material";

import FolderIcon from "@mui/icons-material/Folder";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";

type FileItem = {
  name: string;
  type: "file" | "folder";
  size?: number;
  lastModified?: string;
};

function formatSize(size?: number) {
  if (size === undefined) return "-";
  if (size < 1024) return size + " B";
  const kb = size / 1024;
  if (kb < 1024) return kb.toFixed(1) + " KB";
  const mb = kb / 1024;
  if (mb < 1024) return mb.toFixed(1) + " MB";
  return (mb / 1024).toFixed(1) + " GB";
}

function formatDate(date?: string) {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleString();
}

const ROOT_PREFIX = "";

const FileExplorer: React.FC = () => {
  const [prefix, setPrefix] = useState(ROOT_PREFIX);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [renamingFile, setRenamingFile] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>("");

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");

  const loadFiles = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getFiles(prefix, page + 1, pageSize, search)
      .then((data) => {
        if (!cancelled) {
          setFiles(data.files);
          setTotal(data.total);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Failed to load files.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [prefix, page, pageSize, search]);

  useEffect(() => {
    const cancel = loadFiles();
    return () => cancel();
  }, [loadFiles]);

  const handleFolderClick = useCallback(
    (folderName: string) => {
      setPrefix(prefix ? `${prefix}${folderName}/` : `${folderName}/`);
      setPage(0);
    },
    [prefix]
  );

  const handleBack = useCallback(() => {
    if (!prefix) return;
    const parts = prefix.split("/").filter(Boolean);
    parts.pop();
    setPrefix(parts.length ? parts.join("/") + "/" : "");
    setPage(0);
  }, [prefix]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      await uploadFile(prefix, e.target.files[0]);
      loadFiles();
    } catch (err: any) {
      setUploadError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRenameKeyDown = async (e: React.KeyboardEvent<HTMLInputElement | HTMLDivElement>, item: FileItem) => {
    if (e.key === "Enter") {
      if (!renameValue || renameValue === item.name) {
        setRenamingFile(null);
        return;
      }
      try {
        await renameFile(item.name, renameValue);
        setLoading(true);
        const data = await getFiles(prefix, page + 1, pageSize, search);
        setFiles(data.files);
        setTotal(data.total);
        setRenamingFile(null);
        setSnackbarMessage("File renamed successfully");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
      } catch (err: any) {
        setSnackbarMessage(err.message || "Failed to rename file");
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      } finally {
        setLoading(false);
      }
    } else if (e.key === "Escape") {
      setRenamingFile(null);
    }
  };

  const handleDeleteFile = async (item: FileItem) => {
    if (!window.confirm(`Are you sure you want to delete ${item.name}?`)) {
      return;
    }
    try {
      await deleteFile(item.name);
      setLoading(true);
      const data = await getFiles(prefix, page + 1, pageSize, search);
      setFiles(data.files);
      setTotal(data.total);
      setSnackbarMessage("File deleted successfully");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Failed to delete file");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" gutterBottom>
        S3 Explorer
      </Typography>
      {prefix && (
        <Button variant="outlined" onClick={handleBack} sx={{ mb: 2 }}>
          ← Back
        </Button>
      )}
      <TextField
        placeholder="Search files"
        value={search}
        onChange={handleSearchChange}
        size="small"
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : (
        <>
          <Button
            variant="contained"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            sx={{ mb: 2 }}
          >
            {uploading ? <CircularProgress size={24} /> : "Upload File"}
          </Button>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Size</TableCell>
                <TableCell>Last Modified</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {files.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    No files or folders found.
                  </TableCell>
                </TableRow>
              ) : (
                files.map((item) => (
                  <TableRow key={item.name + item.type}>
                    <TableCell>
                      {item.type === "folder" ? (
                        <Button
                          variant="text"
                          startIcon={<FolderIcon />}
                          onClick={() => handleFolderClick(item.name)}
                          aria-label={`Open folder ${item.name}`}
                        >
                          {item.name}
                        </Button>
                      ) : renamingFile === item.name ? (
                        <TextField
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => handleRenameKeyDown(e, item)}
                          autoFocus
                          size="small"
                          variant="standard"
                        />
                      ) : (
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <InsertDriveFileIcon sx={{ mr: 1 }} />
                          {item.name}
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell align="right">{item.type === "file" ? formatSize(item.size) : "-"}</TableCell>
                    <TableCell>{item.type === "file" ? formatDate(item.lastModified) : "-"}</TableCell>
                    <TableCell>
                      {item.type === "file" && renamingFile !== item.name && (
                        <>
                          <IconButton
                            onClick={() => {
                              setRenamingFile(item.name);
                              setRenameValue(item.name);
                            }}
                            aria-label={`Rename file ${item.name}`}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteFile(item)}
                            disabled={loading}
                            aria-label={`Delete file ${item.name}`}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  count={total}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={pageSize}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  labelRowsPerPage="Files per page"
                />
              </TableRow>
            </TableFooter>
          </Table>
          <Snackbar
            open={snackbarOpen}
            autoHideDuration={6000}
            onClose={() => setSnackbarOpen(false)}
          >
            <Alert
              onClose={() => setSnackbarOpen(false)}
              severity={snackbarSeverity}
              sx={{ width: "100%" }}
            >
              {snackbarMessage}
            </Alert>
          </Snackbar>
        </>
      )}
    </Box>
  );
};

export default FileExplorer;
