import React from 'react';
import logoImg from '../../../Image/logo.png';

/**
 * ProposalCover (Classic V1)
 * Matches the clean centered academic proposal cover layout:
 * Proposal Heading -> Title -> IIUC Logo -> Team Members -> Submitted To -> Course Code & Title
 */
export const ProposalCover = ({ data }) => {
  const {
    proposalType = 'Proposal',
    proposalTitle = '',
    proposalMembers = [],
    teacherName = '',
    teacherDesignation = '',
    teacherDept = '',
    universityName = 'International Islamic University Chittagong',
    courseCode = '',
    courseTitle = '',
  } = data || {};

  const heading = proposalType && proposalType.trim() ? proposalType.trim() : 'Proposal';
  const members =
    Array.isArray(proposalMembers) && proposalMembers.length > 0
      ? proposalMembers
      : [{ name: '', id: '' }];

  const designationLine = [teacherDesignation, teacherDept].filter(Boolean).join(', ');

  return (
    <div className="preview-wrapper proposal-cover-v1">
      <style>{`
        .proposal-cover-v1 * { margin: 0; padding: 0; box-sizing: border-box; }
        .proposal-cover-v1 {
          font-family: 'Times New Roman', Times, serif;
          color: #111827;
        }
        .proposal-cover-v1 .pc1-page {
          width: 210mm;
          height: 296mm;
          min-height: 296mm;
          max-height: 296mm;
          background: #ffffff;
          padding: 12mm;
          position: relative;
          margin: 0 auto;
          overflow: hidden;
          page-break-after: avoid;
        }
        .proposal-cover-v1 .pc1-frame {
          border: 2px solid #1a1a50;
          height: 272mm;
          max-height: 272mm;
          padding: 24px 36px;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
        }
        .proposal-cover-v1 .pc1-content {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
        }
        .proposal-cover-v1 .pc1-top {
          width: 100%;
          padding-top: 8px;
        }
        .proposal-cover-v1 .pc1-heading {
          font-size: 30px;
          font-weight: 700;
          letter-spacing: 1px;
          color: #111827;
          margin-bottom: 22px;
          text-transform: capitalize;
        }
        .proposal-cover-v1 .pc1-title {
          font-size: 18px;
          font-weight: 700;
          line-height: 1.45;
          color: #111827;
          max-width: 92%;
          margin: 0 auto;
          overflow-wrap: anywhere;
        }
        .proposal-cover-v1 .pc1-title-label {
          font-weight: 700;
        }
        .proposal-cover-v1 .pc1-logo-wrap {
          margin: 12px 0;
        }
        .proposal-cover-v1 .pc1-logo {
          width: 175px;
          height: auto;
          display: block;
          margin: 0 auto;
        }
        .proposal-cover-v1 .pc1-section {
          width: 100%;
          margin: 6px 0;
        }
        .proposal-cover-v1 .pc1-section-label {
          font-size: 17px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #111827;
        }
        .proposal-cover-v1 .pc1-section-label-upper {
          font-size: 17px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 8px;
          color: #111827;
        }
        .proposal-cover-v1 .pc1-member-line {
          font-size: 16px;
          line-height: 1.55;
          color: #111827;
          font-weight: 500;
        }
        .proposal-cover-v1 .pc1-teacher-name {
          font-size: 17px;
          font-weight: 700;
          line-height: 1.45;
          color: #111827;
        }
        .proposal-cover-v1 .pc1-teacher-meta {
          font-size: 15.5px;
          line-height: 1.45;
          color: #1f2937;
        }
        .proposal-cover-v1 .pc1-course-wrap {
          width: 100%;
          padding-bottom: 10px;
        }
        .proposal-cover-v1 .pc1-course-line {
          font-size: 16px;
          line-height: 1.55;
          color: #111827;
        }
        .proposal-cover-v1 .pc1-course-label {
          font-weight: 700;
        }
        .proposal-cover-v1 .pc1-site-watermark {
          position: absolute;
          bottom: 8px;
          left: 0;
          width: 100%;
          text-align: center;
          color: #9ca3af;
          font-size: 10px;
          font-family: sans-serif;
          z-index: 10;
        }

        @media print {
          .proposal-cover-v1 .pc1-page {
            width: 210mm;
            height: 296mm !important;
            max-height: 296mm !important;
            min-height: 296mm !important;
            margin: 0 !important;
            padding: 12mm !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      <div className="pc1-page">
        <div className="pc1-frame">
          <div className="pc1-content">
            {/* 1. Proposal Heading & 2. Title */}
            <div className="pc1-top">
              <div className="pc1-heading">{heading}</div>
              <div className="pc1-title">
                <span className="pc1-title-label">Title: </span>
                {proposalTitle || '[Proposal Title]'}
              </div>
            </div>

            {/* 3. IIUC Varsity Logo */}
            <div className="pc1-logo-wrap">
              <img src={logoImg} alt="IIUC Logo" className="pc1-logo" />
            </div>

            {/* 4. Team Members */}
            <div className="pc1-section">
              <div className="pc1-section-label">Team members:</div>
              {members.map((member, idx) => (
                <div key={idx} className="pc1-member-line">
                  {member.name || `[Member ${idx + 1} Name]`} (ID: {member.id || `[ID]`})
                </div>
              ))}
            </div>

            {/* 5. Submitted To */}
            <div className="pc1-section">
              <div className="pc1-section-label-upper">SUBMITTED TO:</div>
              <div className="pc1-teacher-name">{teacherName || '[Teacher Name]'}</div>
              <div className="pc1-teacher-meta">
                {designationLine || '[Designation, Department]'}
              </div>
              <div className="pc1-teacher-meta">
                {universityName || 'International Islamic University Chittagong'}
              </div>
            </div>

            {/* 6. Course Code & Course Title */}
            <div className="pc1-course-wrap">
              <div className="pc1-course-line">
                <span className="pc1-course-label">Course code: </span>
                {courseCode || '[Course Code]'}
              </div>
              <div className="pc1-course-line">
                <span className="pc1-course-label">Course title: </span>
                {courseTitle || '[Course Title]'}
              </div>
            </div>
          </div>
        </div>

        <div className="pc1-site-watermark">https://iiuccoverpage.vercel.app</div>
      </div>
    </div>
  );
};

export default ProposalCover;
