import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit2,
  Plus,
  FileDown,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { UPSCNotification } from '../../../types/studyPlan';
import { notificationStorage } from '../../../services/notificationStorage';

interface AdminNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

export const AdminNotificationsModal: React.FC<AdminNotificationsModalProps> = ({
  isOpen,
  onClose,
  onDataChanged,
}) => {
  const [notifications, setNotifications] = useState<UPSCNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [serialNumber, setSerialNumber] = useState<number>(1);
  const [name, setName] = useState<string>('');
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingPdfDataUrl, setExistingPdfDataUrl] = useState<string>('');
  const [existingPdfFileName, setExistingPdfFileName] = useState<string>('');
  const [existingPdfSize, setExistingPdfSize] = useState<number>(0);

  // Status & validation states
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load all notifications on open
  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await notificationStorage.getAllNotifications();
      setNotifications(data);
      // Determine next S.No.
      if (!editingId) {
        const maxSNo = data.reduce((max, item) => Math.max(max, Number(item.serialNumber) || 0), 0);
        setSerialNumber(maxSNo + 1);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDate(new Date().toISOString().split('T')[0]);
    setIsPublished(true);
    setSelectedFile(null);
    setExistingPdfDataUrl('');
    setExistingPdfFileName('');
    setExistingPdfSize(0);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    const maxSNo = notifications.reduce((max, item) => Math.max(max, Number(item.serialNumber) || 0), 0);
    setSerialNumber(maxSNo + 1);
  };

  // Helper to ensure input[type="date"] gets YYYY-MM-DD
  const toInputDateFormat = (d: string): string => {
    if (!d) return new Date().toISOString().split('T')[0];
    if (d.includes('-')) {
      const parts = d.split('-');
      if (parts[0].length === 2 && parts[2]?.length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    return d;
  };

  // Helper to store as DD-MM-YYYY
  const toStorageDateFormat = (d: string): string => {
    if (!d) return '';
    if (d.includes('-')) {
      const parts = d.split('-');
      if (parts[0].length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    return d;
  };

  const handleEditClick = (notif: UPSCNotification) => {
    setEditingId(notif.id);
    setSerialNumber(notif.serialNumber);
    setName(notif.name);
    setDate(toInputDateFormat(notif.date));
    setIsPublished(notif.isPublished);
    setSelectedFile(null);
    setExistingPdfDataUrl(notif.pdfDataUrl || '');
    setExistingPdfFileName(notif.pdfFileName || '');
    setExistingPdfSize(notif.pdfFileSize || 0);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = notificationStorage.validatePdfFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Only PDF documents (.pdf) are allowed.');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleDelete = async (id: string, notifName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${notifName}"?`)) return;
    try {
      await notificationStorage.deleteNotification(id);
      setSuccessMessage('Notification deleted successfully.');
      if (editingId === id) resetForm();
      await loadNotifications();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setErrorMessage('Failed to delete notification.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Form validations
    if (!name.trim()) {
      setErrorMessage('Please enter the notification name.');
      return;
    }
    if (!date) {
      setErrorMessage('Please select the notification publication date.');
      return;
    }
    if (serialNumber <= 0) {
      setErrorMessage('Please enter a valid positive serial number.');
      return;
    }
    if (!editingId && !selectedFile) {
      setErrorMessage('Please upload a PDF document for this notification.');
      return;
    }

    setIsSaving(true);
    try {
      let pdfDataUrl = existingPdfDataUrl;
      let pdfFileName = existingPdfFileName;
      let pdfFileSize = existingPdfSize;

      if (selectedFile) {
        pdfDataUrl = await notificationStorage.fileToDataUrl(selectedFile);
        pdfFileName = selectedFile.name;
        pdfFileSize = selectedFile.size;
      }

      const id = editingId || `notif-${Date.now()}`;
      const payload: UPSCNotification = {
        id,
        serialNumber: Number(serialNumber),
        name: name.trim(),
        date: toStorageDateFormat(date),
        pdfFileName,
        pdfFileSize,
        pdfDataUrl,
        isPublished,
        createdAt: editingId
          ? notifications.find((n) => n.id === editingId)?.createdAt || new Date().toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await notificationStorage.saveNotification(payload);
      setSuccessMessage(
        editingId ? 'Notification updated successfully!' : 'Notification published successfully!'
      );
      resetForm();
      await loadNotifications();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while saving the notification.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-2xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Admin Panel · UPSC Notifications Management
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Upload, edit, publish, or remove official UPSC circulars and examination PDFs.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
            title="Close Admin Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: Form (Top) + Existing Records (Bottom) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Notifications Alerts */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form Section */}
          <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                {editingId ? <Edit2 className="w-3.5 h-3.5 text-blue-600" /> : <Plus className="w-3.5 h-3.5 text-rose-600" />}
                {editingId ? 'Edit Existing Notification' : 'Upload & Publish New Notification'}
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                >
                  Cancel Edit / Add New
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
              {/* S.No. */}
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  S.No. (Serial Number) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              {/* Publication Date */}
              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Publication Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              {/* Published Toggle */}
              <div className="sm:col-span-5 flex items-center sm:justify-end gap-2 pt-5">
                <label className="text-xs font-bold text-slate-700 cursor-pointer select-none">
                  Published status:
                </label>
                <button
                  type="button"
                  onClick={() => setIsPublished(!isPublished)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isPublished
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-600 border border-slate-300'
                  }`}
                >
                  {isPublished ? '✓ Published (Visible to Students)' : 'Draft (Hidden from Students)'}
                </button>
              </div>
            </div>

            {/* Notification Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Notification Name (Complete Official Title) *
              </label>
              <input
                type="text"
                placeholder="e.g. Civil Services Examination 2025 – Official Notification (CSE Prelims & Mains)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            {/* PDF File Upload Area */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Upload Original PDF Document *
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-rose-400 hover:bg-rose-50/20 transition-all cursor-pointer flex flex-col items-center justify-center text-center"
              >
                <UploadCloud className="w-7 h-7 text-rose-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-800">
                  {selectedFile
                    ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                    : existingPdfFileName
                    ? `Existing PDF: ${existingPdfFileName} (Click to change)`
                    : 'Click to select original PDF document (.pdf)'}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  Strictly PDF documents only (Max 25MB)
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isSaving ? 'Saving into Database...' : editingId ? 'Update Notification' : 'Publish Notification'}
              </button>
            </div>
          </form>

          {/* Existing Uploaded Notifications Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                All Uploaded Notifications ({notifications.length})
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Sorted by Serial Number (S.No.)
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="px-4 py-3 w-16">S.No.</th>
                    <th className="px-4 py-3">Notification Name</th>
                    <th className="px-4 py-3 w-28">Date</th>
                    <th className="px-4 py-3 w-24">Status</th>
                    <th className="px-4 py-3 w-28 text-center">PDF File</th>
                    <th className="px-4 py-3 w-24 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {notifications.map((notif) => (
                    <tr key={notif.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-700">{notif.serialNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{notif.name}</td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{toStorageDateFormat(notif.date)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            notif.isPublished
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {notif.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => notificationStorage.downloadNotificationPdf(notif)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
                          title="Download original uploaded PDF"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditClick(notif)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                            title="Edit Notification"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(notif.id, notif.name)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Delete Notification"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {notifications.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-xs">
                        No notifications found. Use the form above to publish the first notification.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-[#FAF8F5] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
