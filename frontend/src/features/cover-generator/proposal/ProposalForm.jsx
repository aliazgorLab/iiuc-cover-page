import React from 'react';
import { FileText, Users, UserCheck, BookOpen, Plus, Trash2 } from 'lucide-react';
import FormSection from '../../../components/create/FormSection';
import FormInput from '../../../components/FormInput';
import CourseSelector from '../../../components/CourseSelector';
import TeacherSelector from '../../../components/TeacherSelector';
import AcademicInfoToggle from '../../../components/AcademicInfoToggle';
import { MAX_PROPOSAL_MEMBERS, useCoverStore } from '../../../stores/useCoverStore';

const PROPOSAL_PRESETS = ['Proposal', 'Thesis Proposal', 'Paper Proposal', 'Project Proposal'];

export const ProposalForm = () => {
  const {
    proposalData,
    updateProposal,
    proposalMembers,
    handleProposalMemberChange,
    addProposalMember,
    removeProposalMember,
    isGuest,
    setIsGuest,
  } = useCoverStore();

  const handleSyncProfileToForm = (info) => {
    if (info.studentName !== undefined) handleProposalMemberChange(0, 'name', info.studentName);
    if (info.studentId !== undefined) handleProposalMemberChange(0, 'id', info.studentId);
  };

  return (
    <div className="space-y-6">
      {/* Proposal Heading & Title */}
      <FormSection title="Proposal Details" icon={FileText} badge="Heading & Title">
        <div className="space-y-2">
          <FormInput
            label="Proposal Heading"
            value={proposalData.proposalType}
            onChange={(e) => updateProposal('proposalType', e.target.value)}
            placeholder="Proposal (or Thesis Proposal, Paper Proposal, Project Proposal)"
          />
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
              Quick fill:
            </span>
            {PROPOSAL_PRESETS.map((preset) => {
              const isSelected = proposalData.proposalType?.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateProposal('proposalType', preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#006A4E] text-white border-[#006A4E] shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#006A4E]/40 hover:text-[#006A4E]'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Proposal / Research Title <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={proposalData.proposalTitle}
            onChange={(e) => updateProposal('proposalTitle', e.target.value)}
            placeholder="Enter your thesis, paper, or project proposal title..."
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E] transition-all resize-y"
          />
        </div>
      </FormSection>

      {/* Team Members */}
      <FormSection
        title={`Team Members (${proposalMembers.length}/${MAX_PROPOSAL_MEMBERS})`}
        icon={Users}
        badge="1–6 Members"
      >
        <AcademicInfoToggle onSyncToForm={handleSyncProfileToForm} />

        <div className="space-y-3">
          {proposalMembers.map((member, index) => (
            <div
              key={index}
              className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 relative space-y-3"
            >
              {proposalMembers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeProposalMember(index)}
                  className="absolute top-3 right-3 p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                  title="Remove member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}

              <div className="text-[11px] font-black text-[#006A4E] uppercase tracking-wider">
                Member {index + 1}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormInput
                  label="Member Name"
                  value={member.name}
                  onChange={(e) => handleProposalMemberChange(index, 'name', e.target.value)}
                  placeholder="Student Full Name"
                  small
                />
                <FormInput
                  label="Student ID"
                  value={member.id}
                  onChange={(e) => handleProposalMemberChange(index, 'id', e.target.value)}
                  placeholder="e.g. C233093"
                  small
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addProposalMember}
            disabled={proposalMembers.length >= MAX_PROPOSAL_MEMBERS}
            className="w-full py-2.5 border-2 border-dashed border-[#006A4E]/60 text-[#006A4E] rounded-xl hover:bg-[#006A4E]/5 transition-all flex items-center justify-center gap-2 text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Team Member{' '}
            {proposalMembers.length >= MAX_PROPOSAL_MEMBERS &&
              `(Max ${MAX_PROPOSAL_MEMBERS} Reached)`}
          </button>
        </div>
      </FormSection>

      {/* Submitted To (Teacher & University) */}
      <FormSection title="Submitted To" icon={UserCheck} badge="Supervisor">
        <TeacherSelector
          teacherName={proposalData.teacherName}
          teacherDesignation={proposalData.teacherDesignation}
          teacherDept={proposalData.teacherDept}
          isGuest={isGuest}
          onUpdateField={updateProposal}
          onToggleGuest={setIsGuest}
        />

        <FormInput
          label="University Name"
          value={proposalData.universityName}
          onChange={(e) => updateProposal('universityName', e.target.value)}
          placeholder="International Islamic University Chittagong"
        />
      </FormSection>

      {/* Course Details */}
      <FormSection title="Course Information" icon={BookOpen} badge="Course">
        <CourseSelector
          courseCode={proposalData.courseCode}
          courseTitle={proposalData.courseTitle}
          onUpdateField={updateProposal}
        />
      </FormSection>
    </div>
  );
};

export default ProposalForm;
