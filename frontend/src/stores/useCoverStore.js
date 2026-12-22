import { createContext, useContext } from 'react';
import { createStore, useStore } from 'zustand';

export const MAX_PROJECT_MEMBERS = 6;
export const MAX_PROPOSAL_MEMBERS = 6;

const initialAssignment = {
  assignmentTitle: '',
  courseCode: '',
  courseTitle: '',
  teacherName: '',
  teacherDesignation: '',
  teacherDept: '',
  studentName: '',
  studentId: '',
  section: '',
  semester: '',
  studentDept: '',
  submissionDate: '',
};

const initialLabReport = {
  experimentNo: '',
  experimentName: '',
  includeExperimentDate: false,
  experimentDate: '',
  courseCode: '',
  courseTitle: '',
  teacherName: '',
  teacherDesignation: '',
  teacherDept: '',
  studentName: '',
  studentId: '',
  section: '',
  semester: '',
  studentDept: '',
  submissionDate: '',
};

const initialLabIndex = {
  courseCode: '',
  courseTitle: '',
  studentName: '',
  studentId: '',
  section: '',
  experiments: [{ no: '', date: '', name: '' }],
};

const initialProject = {
  projectTitle: '',
  courseCode: '',
  courseTitle: '',
  teacherName: '',
  teacherDesignation: '',
  teacherDept: '',
  date: '',
  departmentName: '',
};

const initialProposal = {
  proposalType: 'Proposal',
  proposalTitle: '',
  courseCode: '',
  courseTitle: '',
  teacherName: '',
  teacherDesignation: '',
  teacherDept: '',
  universityName: 'International Islamic University Chittagong',
};

export const createCoverStore = () => createStore((set, get) => ({
  activeTab: 'assignment', // assignment, labReport, labIndex, project, proposal
  assignmentVersion: 'v1', // 'v1' | 'v2' — template version switcher
  proposalVersion: 'v1', // 'v1' | 'v2' — classic docx vs modern IIUC layout
  labReportVersion: 'v1', // 'v1' | 'v2' — classic vs editorial lab report
  error: '',
  autoSaved: false,

  // Smart PDF Attachment
  attachedPdf: null, // { file, name, size, pages }
  setAttachedPdf: (pdf) => set({ attachedPdf: pdf }),
  removeAttachedPdf: () => set({ attachedPdf: null }),

  // Centralized Student Academic Profile Auto-Fill State
  studentInfo: { name: '', id: '', department: '', section: '' },
  useSavedInfo: true,
  setUseSavedInfo: (val) => set({ useSavedInfo: val }),
  setStudentInfo: (info) => set({ studentInfo: { ...info } }),

  // Guest Teacher toggle & search states
  isGuest: false,
  teacherSuggestions: [],
  showTeacherSuggestions: false,

  // Course search states
  courseSuggestions: [],
  showCourseSuggestions: false,
  activeCourseField: '', // 'code' or 'title'

  // Forms
  assignmentData: { ...initialAssignment },
  labReportData: { ...initialLabReport },
  labIndexData: { ...initialLabIndex },
  projectData: { ...initialProject },
  groupMembers: [{ name: '', id: '' }],
  proposalData: { ...initialProposal },
  proposalMembers: [{ name: '', id: '' }],

  // Actions
  setActiveTab: (tab) => set({ activeTab: tab, error: '' }),
  setAssignmentVersion: (ver) => set({ assignmentVersion: ver }),
  setProposalVersion: (ver) => set({ proposalVersion: ver }),
  setLabReportVersion: (ver) => set({ labReportVersion: ver }),
  setError: (msg) => set({ error: msg }),
  setAutoSaved: (val) => set({ autoSaved: val }),
  setIsGuest: (val) => set({ isGuest: val }),

  setTeacherSuggestions: (list, show) =>
    set({ teacherSuggestions: list, showTeacherSuggestions: show }),
  setCourseSuggestions: (list, show, field = '') =>
    set({
      courseSuggestions: list,
      showCourseSuggestions: show,
      activeCourseField: field,
    }),

  updateAssignment: (field, value) =>
    set((state) => ({
      assignmentData: { ...state.assignmentData, [field]: value },
    })),

  updateAssignmentField: (field, value) =>
    set((state) => ({
      assignmentData: { ...state.assignmentData, [field]: value },
    })),

  updateLabReport: (field, value) =>
    set((state) => ({
      labReportData: { ...state.labReportData, [field]: value },
    })),

  updateLabReportField: (field, value) =>
    set((state) => ({
      labReportData: { ...state.labReportData, [field]: value },
    })),

  updateLabIndex: (field, value) =>
    set((state) => ({
      labIndexData: { ...state.labIndexData, [field]: value },
    })),

  updateLabIndexField: (field, value) =>
    set((state) => ({
      labIndexData: { ...state.labIndexData, [field]: value },
    })),

  setAssignmentData: (data) =>
    set((state) => ({
      assignmentData: { ...initialAssignment, ...data },
    })),

  setLabReportData: (data) =>
    set((state) => ({
      labReportData: { ...initialLabReport, ...data },
    })),

  setLabIndexData: (data) =>
    set((state) => ({
      labIndexData: { ...initialLabIndex, ...data },
    })),

  setProjectData: ({ groupMembers, ...data }) =>
    set({
      projectData: { ...initialProject, ...data },
      groupMembers: Array.isArray(groupMembers) && groupMembers.length
        ? groupMembers.slice(0, MAX_PROJECT_MEMBERS)
        : [{ name: '', id: '' }],
    }),

  updateProposal: (field, value) =>
    set((state) => ({
      proposalData: { ...state.proposalData, [field]: value },
    })),

  setProposalData: ({ proposalMembers, ...data }) =>
    set({
      proposalData: { ...initialProposal, ...data },
      proposalMembers: Array.isArray(proposalMembers) && proposalMembers.length
        ? proposalMembers.slice(0, MAX_PROPOSAL_MEMBERS)
        : [{ name: '', id: '' }],
    }),

  handleProposalMemberChange: (index, field, value) =>
    set((state) => ({
      proposalMembers: state.proposalMembers.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      ),
    })),

  addProposalMember: () =>
    set((state) => {
      if (state.proposalMembers.length < MAX_PROPOSAL_MEMBERS) {
        return {
          proposalMembers: [...state.proposalMembers, { name: '', id: '' }],
        };
      }
      return state;
    }),

  removeProposalMember: (index) =>
    set((state) => {
      if (state.proposalMembers.length > 1) {
        return {
          proposalMembers: state.proposalMembers.filter((_, i) => i !== index),
        };
      }
      return state;
    }),

  updateExperiment: (index, field, value) =>
    set((state) => ({
      labIndexData: {
        ...state.labIndexData,
        experiments: state.labIndexData.experiments.map((exp, i) =>
          i === index ? { ...exp, [field]: value } : exp
        ),
      },
    })),

  addExperiment: () =>
    set((state) => ({
      labIndexData: {
        ...state.labIndexData,
        experiments: [
          ...state.labIndexData.experiments,
          { no: '', date: '', name: '' },
        ],
      },
    })),

  deleteExperiment: (index) =>
    set((state) => ({
      labIndexData: {
        ...state.labIndexData,
        experiments: state.labIndexData.experiments.filter((_, i) => i !== index),
      },
    })),

  setExperiments: (experiments) =>
    set((state) => ({
      labIndexData: { ...state.labIndexData, experiments },
    })),

  mergeExperiments: (importedList) =>
    set((state) => {
      const existing = state.labIndexData.experiments || [];
      const expMap = new Map();

      for (const item of existing) {
        if (item.no || item.name) {
          const key = (item.no || item.name).trim().toLowerCase();
          expMap.set(key, { ...item });
        }
      }

      for (const item of importedList) {
        const key = (item.number || item.no || item.name || '').trim().toLowerCase();
        if (key && !expMap.has(key)) {
          expMap.set(key, {
            no: item.number || item.no || '01',
            date: item.date || '',
            name: item.name || '',
          });
        }
      }

      const merged = Array.from(expMap.values());
      return {
        labIndexData: {
          ...state.labIndexData,
          experiments: merged.length > 0 ? merged : existing,
        },
      };
    }),

  updateProject: (field, value) =>
    set((state) => ({
      projectData: { ...state.projectData, [field]: value },
    })),

  handleMemberChange: (index, field, value) =>
    set((state) => ({
      groupMembers: state.groupMembers.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      ),
    })),

  addMember: () =>
    set((state) => {
      if (state.groupMembers.length < MAX_PROJECT_MEMBERS) {
        return {
          groupMembers: [...state.groupMembers, { name: '', id: '' }],
        };
      }
      return state;
    }),

  removeMember: (index) =>
    set((state) => {
      if (state.groupMembers.length > 1) {
        return {
          groupMembers: state.groupMembers.filter((_, i) => i !== index),
        };
      }
      return state;
    }),

  // Hydrate Profile into active tab forms directly from student academic profile
  hydrateProfile: (profile) => {
    if (!profile) return;
    const { name, studentName, studentId, department, departmentName, section, semester } = profile;
    const sName = studentName ?? name ?? '';
    const sId = studentId ?? '';
    const sDept = department ?? departmentName ?? '';
    const sSec = section ?? '';
    const sSem = semester ?? '';

    set((state) => ({
      assignmentData: {
        ...state.assignmentData,
        studentName: sName,
        studentId: sId,
        studentDept: sDept,
        section: sSec,
        semester: sSem,
      },
      labReportData: {
        ...state.labReportData,
        studentName: sName,
        studentId: sId,
        studentDept: sDept,
        section: sSec,
        semester: sSem,
      },
      labIndexData: {
        ...state.labIndexData,
        studentName: sName,
        studentId: sId,
        section: sSec,
        semester: sSem,
      },
      projectData: {
        ...state.projectData,
        departmentName: sDept,
        section: sSec,
        semester: sSem,
      },
      groupMembers: [
        {
          name: sName,
          id: sId,
        },
        ...state.groupMembers.slice(1),
      ],
      proposalMembers: [
        {
          name: sName,
          id: sId,
        },
        ...state.proposalMembers.slice(1),
      ],
    }));
  },

  clearStudentInfo: () =>
    set((state) => ({
      studentInfo: { name: '', id: '', department: '', section: '' },
      assignmentData: {
        ...state.assignmentData,
        studentName: '',
        studentId: '',
        studentDept: '',
        section: '',
        semester: '',
      },
      labReportData: {
        ...state.labReportData,
        studentName: '',
        studentId: '',
        studentDept: '',
        section: '',
        semester: '',
      },
      labIndexData: {
        ...state.labIndexData,
        studentName: '',
        studentId: '',
        section: '',
        semester: '',
      },
      projectData: {
        ...state.projectData,
        departmentName: '',
        section: '',
        semester: '',
      },
      groupMembers: [{ name: '', id: '' }],
      proposalMembers: [{ name: '', id: '' }],
    })),


  getCurrentData: () => {
    const state = get();
    switch (state.activeTab) {
      case 'assignment':
        return state.assignmentData;
      case 'labReport':
        return state.labReportData;
      case 'labIndex':
        return state.labIndexData;
      case 'project':
        return { ...state.projectData, groupMembers: state.groupMembers };
      case 'proposal':
        return { ...state.proposalData, proposalMembers: state.proposalMembers };
      default:
        return {};
    }
  },
}));

const workspaceStore = createCoverStore();
export const CoverStoreContext = createContext(workspaceStore);
export function useCoverStore(selector) {
  return useStore(useContext(CoverStoreContext), selector);
}
useCoverStore.getState = workspaceStore.getState;
