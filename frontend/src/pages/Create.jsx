import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FileText, Clock, Trash2, CheckCircle2 } from 'lucide-react';
import { useCoverStore } from '../stores/useCoverStore';
import { useUserStore } from '../stores/useUserStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useStudentAcademicInfo } from '../hooks/useStudentAcademicInfo';
import AssignmentForm from '../features/cover-generator/assignment/AssignmentForm';
import AssignmentCover from '../features/cover-generator/assignment/AssignmentCover';
import AssignmentCoverV2 from '../features/cover-generator/assignment/AssignmentCoverV2';
import LabReportForm from '../features/cover-generator/lab-report/LabReportForm';
import LabReportCover from '../features/cover-generator/lab-report/LabReportCover';
import LabReportCoverV2 from '../features/cover-generator/lab-report/LabReportCoverV2';
import LabIndexForm from '../features/cover-generator/lab-index/LabIndexForm';
import LabIndexCover from '../features/cover-generator/lab-index/LabIndexCover';
import ProjectForm from '../features/cover-generator/project/ProjectForm';
import ProjectCover from '../components/covers/ProjectCover';
import ProposalForm from '../features/cover-generator/proposal/ProposalForm';
import ProposalCover from '../features/cover-generator/proposal/ProposalCover';
import ProposalCoverV2 from '../features/cover-generator/proposal/ProposalCoverV2';
import DocumentSelector from '../components/create/DocumentSelector';
import PreviewPanel from '../components/create/PreviewPanel';
import ClassShareButton from '../components/create/ClassShareButton';
import WelcomeTour from './WelcomeTour';
import StudentProfileCard from '../components/StudentProfileCard';
import { validateCoverForm } from '../utils/validators';
import { exportToPDF } from '../utils/pdfExporter';
import { exportToJPG } from '../utils/jpgExporter';
import { AdminModal } from '../features/admin/components/AdminModal';

import { API_BASE_URL as API } from '../config/apiConfig';


const Create = ({ sharedClass = false }) => {
  const componentRef = useRef(null);
  const [searchParams] = useSearchParams();
  const touring = !sharedClass && searchParams.get('tour') === '1';
  useStudentAcademicInfo();

  const {
    activeTab,
    setActiveTab,
    assignmentVersion,
    setAssignmentVersion,
    proposalVersion,
    setProposalVersion,
    labReportVersion,
    setLabReportVersion,
    error,
    setError,
    autoSaved,
    setAutoSaved,
    hydrateProfile,
    getCurrentData,
    updateAssignmentField,
    updateLabReportField,
    updateLabIndexField,
    setProjectData,
    setProposalData,
    assignmentData,
    labReportData,
    labIndexData,
    projectData,
    groupMembers,
    proposalMembers,
    attachedPdf,
    setAttachedPdf,
    removeAttachedPdf,
  } = useCoverStore();

  const { studentName, studentId, departmentName, updateField } = useUserStore();
  const { isAuthenticated, isGuest } = useAuthStore();

  const [draftPrompt, setDraftPrompt] = useState(null);
  const [lastDraftSavedTime, setLastDraftSavedTime] = useState(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  // Handle URL query parameter auto-selection
  useEffect(() => {
    if (sharedClass) return;
    const typeParam = searchParams.get('type');
    if (typeParam) {
      const slugToTab = {
        'assignment': 'assignment',
        'lab-report': 'labReport',
        'lab-index': 'labIndex',
        'project': 'project',
        'proposal': 'proposal',
      };
      if (slugToTab[typeParam]) {
        setActiveTab(slugToTab[typeParam]);
      }
    }
    // ?design=v2 preselects the second design (e.g. from the release notes).
    if (searchParams.get('design') === 'v2') {
      if (typeParam === 'lab-report') setLabReportVersion('v2');
      else if (typeParam === 'proposal') setProposalVersion('v2');
      else if (!typeParam || typeParam === 'assignment') setAssignmentVersion('v2');
    }
  }, [searchParams, setActiveTab, sharedClass, setAssignmentVersion, setLabReportVersion, setProposalVersion]);

  // Check for unfinished drafts on mount
  useEffect(() => {
    if (!token || sharedClass || touring) return;
    fetch(`${API}/drafts`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data && json.data.length > 0) {
          setDraftPrompt(json.data[0]); // Pick latest draft
        }
      })
      .catch(() => {});
  }, [token, sharedClass, touring]);

  // 30-Second Auto Save Draft Interval
  const currentData = getCurrentData();

  const autoSaveDraftToBackend = useCallback(async () => {
    if (!token) return;
    try {
      const mapType = {
        assignment: 'ASSIGNMENT',
        labReport: 'LAB_REPORT',
        labIndex: 'LAB_INDEX',
        project: 'PROJECT',
        proposal: 'PROPOSAL',
      };
      await fetch(`${API}/drafts/save`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          coverType: mapType[activeTab] || 'ASSIGNMENT',
          coverData: currentData,
        }),
      });
      setLastDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setAutoSaved(true);
      setTimeout(() => setAutoSaved(false), 2500);
    } catch {}
  }, [token, activeTab, currentData, setAutoSaved]);

  useEffect(() => {
    if (sharedClass || touring) return;
    const interval = setInterval(() => {
      autoSaveDraftToBackend();
    }, 30000); // 30 seconds auto-save
    return () => clearInterval(interval);
  }, [autoSaveDraftToBackend, sharedClass, touring]);

  const handleRestoreDraft = () => {
    if (!draftPrompt) return;
    const { coverType, coverData } = draftPrompt;
    const typeToTab = {
      ASSIGNMENT: 'assignment',
      LAB_REPORT: 'labReport',
      LAB_INDEX: 'labIndex',
      PROJECT: 'project',
      PROPOSAL: 'proposal',
    };
    const tab = typeToTab[coverType] || 'assignment';
    setActiveTab(tab);

    if (coverData) {
      if (tab === 'assignment') {
        Object.entries(coverData).forEach(([k, v]) => updateAssignmentField(k, v));
      } else if (tab === 'labReport') {
        Object.entries(coverData).forEach(([k, v]) => updateLabReportField(k, v));
      } else if (tab === 'labIndex') {
        Object.entries(coverData).forEach(([k, v]) => updateLabIndexField(k, v));
      } else if (tab === 'project') {
        setProjectData(coverData);
      } else if (tab === 'proposal') {
        setProposalData(coverData);
      }
    }
    toast.success('Draft restored');
    setDraftPrompt(null);
  };

  const handleDiscardDraft = async () => {
    if (!draftPrompt) return;
    try {
      await fetch(`${API}/drafts/${draftPrompt._id}`, { method: 'DELETE', headers });
      toast.info('Draft discarded');
    } catch {}
    setDraftPrompt(null);
  };

  // Sync profile edits into user store (only if authenticated)
  useEffect(() => {
    if (!isAuthenticated || sharedClass) return;

    let name = assignmentData.studentName || labReportData.studentName || labIndexData.studentName || '';
    let id = assignmentData.studentId || labReportData.studentId || labIndexData.studentId || '';
    let dept = assignmentData.studentDept || labReportData.studentDept || projectData.departmentName || '';

    if (groupMembers && groupMembers.length > 0) {
      name = name || groupMembers[0].name || '';
      id = id || groupMembers[0].id || '';
    }
    if (proposalMembers && proposalMembers.length > 0) {
      name = name || proposalMembers[0].name || '';
      id = id || proposalMembers[0].id || '';
    }

    if (name || id || dept) {
      updateField('studentName', name);
      updateField('studentId', id);
      updateField('departmentName', dept);
    }
  }, [
    isAuthenticated,
    sharedClass,
    assignmentData.studentName,
    assignmentData.studentId,
    assignmentData.studentDept,
    labReportData.studentName,
    labReportData.studentId,
    labReportData.studentDept,
    labIndexData.studentName,
    labIndexData.studentId,
    projectData.departmentName,
    groupMembers,
    proposalMembers,
    updateField,
  ]);

  const getActiveLabel = () => {
    switch (activeTab) {
      case 'assignment': return 'Assignment Cover';
      case 'labReport': return 'Lab Report Cover';
      case 'labIndex': return 'Lab Index Matrix';
      case 'project': return 'Group Project Cover';
      case 'proposal': return 'Proposal Cover';
      default: return 'Cover Document';
    }
  };

  const [lastSavedHash, setLastSavedHash] = useState('');
  const [incompleteModal, setIncompleteModal] = useState(null); // { type: 'PDF' | 'JPG' | 'CLOUD', completed: 0, total: 0 }

  const getCoverHash = (tab, data, attach) => {
    try {
      const attachKey = attach ? `${attach.name}_${attach.size}_${attach.pages}` : 'none';
      return `${tab}_${JSON.stringify(data)}_${attachKey}`;
    } catch {
      return `${tab}_${Date.now()}`;
    }
  };

  const executeExport = async (exportType) => {
    if (activeTab === 'project' && exportType !== 'CLOUD') {
      const cover = componentRef.current;
      const frame = cover.querySelector('.border-frame');
      const footer = cover.querySelector('.campus-img');
      if (footer.getBoundingClientRect().bottom > frame.getBoundingClientRect().bottom - frame.clientTop) {
        const message = 'The project details exceed one A4 page. Shorten the longest entry before downloading.';
        setError(message);
        toast.error(message);
        return;
      }
    }

    const filePrefix =
      activeTab === 'assignment'
        ? 'Assignment'
        : activeTab === 'labReport'
        ? 'LabReport'
        : activeTab === 'project'
        ? 'ProjectReport'
        : activeTab === 'proposal'
        ? 'ProposalCover'
        : 'LabIndex';

    const mapType = {
      assignment: 'ASSIGNMENT',
      labReport: 'LAB_REPORT',
      labIndex: 'LAB_INDEX',
      project: 'PROJECT',
      proposal: 'PROPOSAL',
    };

    const currentHash = getCoverHash(activeTab, currentData, attachedPdf);

    const payloadCoverData = {
      ...currentData,
      hasAttachment: Boolean(attachedPdf),
      attachment: attachedPdf
        ? {
            filename: attachedPdf.name,
            pages: attachedPdf.pages,
          }
        : null,
      exportType: exportType === 'PDF' && attachedPdf ? 'MERGED_PDF' : exportType,
    };

    // Auto Save to Cloud History for logged-in students before starting PDF/JPG download
    if (token && exportType !== 'CLOUD') {
      if (lastSavedHash !== currentHash) {
        try {
          toast.loading('Saving to history', { toastId: 'export' });
          const res = await fetch(`${API}/covers/save`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              coverType: mapType[activeTab] || 'ASSIGNMENT',
              coverData: payloadCoverData,
            }),
          });

          if (res.ok) {
            setLastSavedHash(currentHash);
            toast.loading('Saved · preparing download', { toastId: 'export' });
          } else {
            toast.loading('Not saved to history · downloading', { toastId: 'export' });
          }
        } catch {
          toast.loading('Not saved to history · downloading', { toastId: 'export' });
        }
      }
    } else if (token && exportType === 'CLOUD') {
      if (lastSavedHash === currentHash) {
        toast.info('Already in your history');
        return;
      }
      try {
        const res = await fetch(`${API}/covers/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            coverType: mapType[activeTab] || 'ASSIGNMENT',
            coverData: payloadCoverData,
          }),
        });

        if (res.ok) {
          setLastSavedHash(currentHash);
          toast.success('Saved to history');
        } else {
          toast.error('Couldn’t save to history');
        }
      } catch {
        toast.error('Couldn’t save to history');
      }
      return;
    }

    // Trigger PDF / JPG Download
    if (exportType === 'PDF') {
      exportToPDF(componentRef.current, filePrefix, currentData.studentId, attachedPdf);
    } else if (exportType === 'JPG') {
      exportToJPG(componentRef.current, filePrefix, currentData.studentId);
    }
  };

  const handleSaveCloud = async () => {
    const { isValid, message } = validateCoverForm(activeTab, currentData);
    if (!isValid) {
      setError(message);
      toast.error(message);
      return;
    }
    setError('');

    if (activeTab === 'labIndex') {
      const exps = currentData.experiments || [];
      const total = exps.length;
      const completed = exps.filter((e) => e.date && e.date.trim().length > 0).length;
      if (completed < total) {
        setIncompleteModal({ type: 'CLOUD', completed, total });
        return;
      }
    }

    executeExport('CLOUD');
  };

  const handlePDFDownload = () => {
    const { isValid, message } = validateCoverForm(activeTab, currentData);
    if (!isValid) {
      setError(message);
      toast.error(message);
      return;
    }
    setError('');

    if (activeTab === 'labIndex') {
      const exps = currentData.experiments || [];
      const total = exps.length;
      const completed = exps.filter((e) => e.date && e.date.trim().length > 0).length;
      if (completed < total) {
        setIncompleteModal({ type: 'PDF', completed, total });
        return;
      }
    }

    executeExport('PDF');
  };

  const handleJPGDownload = () => {
    const { isValid, message } = validateCoverForm(activeTab, currentData);
    if (!isValid) {
      setError(message);
      toast.error(message);
      return;
    }
    setError('');

    if (activeTab === 'labIndex') {
      const exps = currentData.experiments || [];
      const total = exps.length;
      const completed = exps.filter((e) => e.date && e.date.trim().length > 0).length;
      if (completed < total) {
        setIncompleteModal({ type: 'JPG', completed, total });
        return;
      }
    }

    executeExport('JPG');
  };

  return (
    <div className="lv2 min-h-screen pb-28 lg:pb-16 w-full overflow-x-hidden bg-slate-50">
      {/* Workspace header */}
      <section className="lv2-paper border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-24 pb-6 sm:pt-28 lg:pt-32 lg:pb-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="h-px w-8 bg-[#006A4E]" />
                <span className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">Cover studio</span>
                {lastDraftSavedTime && (
                  <span className="lv2-mono text-[10px] text-slate-400">· Draft saved {lastDraftSavedTime}</span>
                )}
              </div>
              <h1 className="mt-4 font-display font-extrabold text-slate-900 text-[2rem] sm:text-5xl tracking-[-0.03em] leading-[1.05]">
                {sharedClass ? 'Your class cover.' : 'Make your cover.'}
              </h1>
              <p className="mt-3 text-slate-600 max-w-lg">
                {sharedClass
                  ? 'Your classmate filled in the course and teacher. Add your name and student ID, then download your copy.'
                  : 'Choose a format, fill in the details, and download. The preview updates as you type.'}
              </p>
            </div>

            <StudentProfileCard
              studentName={isAuthenticated ? studentName : ''}
              studentId={isAuthenticated ? studentId : ''}
              departmentName={isAuthenticated ? departmentName : ''}
              autoSaved={autoSaved}
              isGuest={!isAuthenticated || isGuest}
            />
          </div>

          {touring && <WelcomeTour />}
          {!sharedClass && <DocumentSelector />}
        </div>
      </section>

      <div className="w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-8 lg:pt-10">
        {/* Form + live preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lv2-form lg:col-span-6 space-y-6">
            {activeTab === 'assignment' && <AssignmentForm />}
            {activeTab === 'labReport' && <LabReportForm />}
            {activeTab === 'labIndex' && <LabIndexForm />}
            {activeTab === 'project' && <ProjectForm />}
            {activeTab === 'proposal' && <ProposalForm />}
          </div>

          {/* Right Column: Live A4 Document Preview Panel */}
          <div id="cover-preview" className="lg:col-span-6 scroll-mt-20">
            {/* Design version switcher (assignment, lab report & proposal have two designs) */}
            {(() => {
              const designs = {
                assignment: [assignmentVersion, setAssignmentVersion, 'Editorial V2'],
                labReport: [labReportVersion, setLabReportVersion, 'Editorial V2'],
                proposal: [proposalVersion, setProposalVersion, 'Modern V2'],
              }[activeTab];
              if (!designs) return null;
              const [current, setVersion, v2Label] = designs;
              const options = [['v1', 'Classic V1'], ['v2', v2Label]];
              return (
                <div className="flex items-center justify-between sm:justify-end gap-3 mb-3">
                  <span className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Design</span>
                  <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-0.5" role="radiogroup" aria-label="Cover design">
                    {options.map(([v, label]) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={current === v}
                        onClick={() => setVersion(v)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-300 ${
                          current === v ? 'bg-[#1a1a50] text-white' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
            <PreviewPanel
              shareControl={(activeTab === 'assignment' || activeTab === 'labReport') && (
                <ClassShareButton type={activeTab} design={activeTab === 'assignment' ? assignmentVersion : 'v1'} data={currentData} />
              )}
              title="Live preview"
              badge={
                activeTab === 'assignment' && assignmentVersion === 'v2'
                  ? 'Assignment Cover · Editorial V2'
                  : activeTab === 'labReport' && labReportVersion === 'v2'
                  ? 'Lab Report Cover · Editorial V2'
                  : activeTab === 'proposal' && proposalVersion === 'v2'
                  ? 'Proposal Cover · Modern V2'
                  : getActiveLabel()
              }
              error={error}
              onPDFDownload={handlePDFDownload}
              onJPGDownload={handleJPGDownload}
              onSaveCloud={handleSaveCloud}
              attachedPdf={attachedPdf}
              onAttachPdf={setAttachedPdf}
              onRemovePdf={removeAttachedPdf}
            >
              {activeTab === 'assignment' && assignmentVersion === 'v2' && <AssignmentCoverV2 data={currentData} />}
              {activeTab === 'assignment' && assignmentVersion !== 'v2' && <AssignmentCover data={currentData} />}
              {activeTab === 'labReport' && labReportVersion === 'v2' && <LabReportCoverV2 data={currentData} />}
              {activeTab === 'labReport' && labReportVersion !== 'v2' && <LabReportCover data={currentData} />}
              {activeTab === 'labIndex' && <LabIndexCover data={currentData} />}
              {activeTab === 'project' && <ProjectCover {...currentData} />}
              {activeTab === 'proposal' && proposalVersion === 'v2' && <ProposalCoverV2 data={currentData} />}
              {activeTab === 'proposal' && proposalVersion !== 'v2' && <ProposalCover data={currentData} />}
            </PreviewPanel>
          </div>
        </div>

      </div>

      {/* Mobile action bar: preview and download stay one tap away */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => document.getElementById('cover-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="flex-1 h-12 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800"
          >
            Preview
          </button>
          <button
            type="button"
            onClick={handlePDFDownload}
            className="flex-[1.4] h-12 rounded-xl bg-[#006A4E] text-white text-sm font-semibold active:bg-[#00523d]"
          >
            {attachedPdf ? 'Download merged PDF' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Restore Draft Prompt Modal */}
      <AdminModal
        title="Continue Unfinished Academic Cover?"
        isOpen={!touring && Boolean(draftPrompt)}
        onClose={handleDiscardDraft}
        size="md"
      >
        {draftPrompt && (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#006A4E]" />
                <span className="text-xs font-black text-[#006A4E] uppercase">
                  Saved Draft: {draftPrompt.coverType}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Course: <span className="font-bold text-slate-800">{draftPrompt.coverData?.courseCode || 'Unspecified'} — {draftPrompt.coverData?.courseTitle || 'Untitled'}</span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                Last edited: {new Date(draftPrompt.lastEdited || draftPrompt.updatedAt).toLocaleString('en-GB')}
              </p>
            </div>
            <p className="text-xs text-slate-500">Would you like to restore this draft or start a new cover?</p>
            <div className="flex gap-3">
              <button
                onClick={handleDiscardDraft}
                className="flex-1 py-2 px-4 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Discard & Start Fresh
              </button>
              <button
                onClick={handleRestoreDraft}
                className="flex-1 py-2 px-4 bg-[#006A4E] text-white rounded-lg text-xs font-bold hover:bg-[#005540] transition-all cursor-pointer"
              >
                Restore Draft
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Incomplete Lab Index Warning Modal */}
      <AdminModal
        title="⚠ Lab Index Incomplete"
        isOpen={Boolean(incompleteModal)}
        onClose={() => setIncompleteModal(null)}
        size="sm"
      >
        {incompleteModal && (
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-amber-900">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-black uppercase">Partial Experiment Dates</span>
              </div>
              <p className="text-xs font-bold">
                You have completed {incompleteModal.completed} of {incompleteModal.total} experiments in this index.
              </p>
              <p className="text-[11px] font-medium text-amber-800">
                Generate or export Lab Index cover anyway?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setIncompleteModal(null)}
                className="flex-1 py-2 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Cancel & Fill Dates
              </button>
              <button
                onClick={() => {
                  const type = incompleteModal.type;
                  setIncompleteModal(null);
                  executeExport(type);
                }}
                className="flex-1 py-2 px-4 bg-[#006A4E] text-white rounded-xl text-xs font-bold hover:bg-[#005540] transition-all cursor-pointer shadow-sm"
              >
                Continue Generating
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Hidden Full-Scale Element for Off-Screen PDF/JPG Export */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div ref={componentRef}>
          {activeTab === 'assignment' && assignmentVersion === 'v2' && <AssignmentCoverV2 data={currentData} />}
          {activeTab === 'assignment' && assignmentVersion !== 'v2' && <AssignmentCover data={currentData} />}
          {activeTab === 'labReport' && labReportVersion === 'v2' && <LabReportCoverV2 data={currentData} />}
          {activeTab === 'labReport' && labReportVersion !== 'v2' && <LabReportCover data={currentData} />}
          {activeTab === 'labIndex' && <LabIndexCover data={currentData} />}
          {activeTab === 'project' && <ProjectCover {...currentData} />}
          {activeTab === 'proposal' && proposalVersion === 'v2' && <ProposalCoverV2 data={currentData} />}
          {activeTab === 'proposal' && proposalVersion !== 'v2' && <ProposalCover data={currentData} />}
        </div>
      </div>
    </div>
  );
};

export default Create;
