import React from 'react';
import logoImg from '../../../Image/logo.png';
import footerImg from '../../../Image/footer.png';

/**
 * ProposalCoverV2 (Modern IIUC Institutional Layout)
 * Elevated Swiss-inspired card layout with IIUC emerald, gold & navy accents
 * while preserving the exact Proposal Cover section flow.
 */
export const ProposalCoverV2 = ({ data }) => {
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
    <div className="preview-wrapper proposal-cover-v2">
      <style>{`
        .proposal-cover-v2 * { margin: 0; padding: 0; box-sizing: border-box; }
        .proposal-cover-v2 {
          font-family: 'Inter', 'Segoe UI', sans-serif;
          color: #0f172a;
          line-height: 1.4;
        }
        .proposal-cover-v2 .pc2-page {
          width: 210mm;
          height: 296mm;
          min-height: 296mm;
          max-height: 296mm;
          background: #ffffff;
          position: relative;
          margin: 0 auto;
          overflow: hidden;
          page-break-after: avoid;
          display: flex;
          flex-direction: column;
        }
        .proposal-cover-v2 .pc2-top-bar {
          height: 8mm;
          width: 100%;
          background: linear-gradient(90deg, #006B54 0%, #00543f 45%, #132238 100%);
          flex-shrink: 0;
        }
        .proposal-cover-v2 .pc2-left-accent {
          position: absolute;
          left: 10mm;
          top: 12mm;
          bottom: 24mm;
          width: 2.5px;
          background: linear-gradient(180deg, #006B54 0%, #D4AF37 50%, #132238 100%);
          border-radius: 4px;
          z-index: 1;
        }
        .proposal-cover-v2 .pc2-content {
          position: relative;
          z-index: 2;
          flex: 1;
          padding: 14mm 18mm 10mm 20mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
        }
        .proposal-cover-v2 .pc2-badge {
          display: inline-block;
          padding: 6px 22px;
          border-radius: 9999px;
          background: #006B54;
          color: #ffffff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: 0 4px 12px rgba(0, 107, 84, 0.18);
        }
        .proposal-cover-v2 .pc2-title-card {
          width: 100%;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-top: 3px solid #D4AF37;
          border-radius: 12px;
          padding: 18px 24px;
        }
        .proposal-cover-v2 .pc2-title-kicker {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #006B54;
          margin-bottom: 6px;
        }
        .proposal-cover-v2 .pc2-title-text {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .proposal-cover-v2 .pc2-logo-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          margin: 10px 0;
        }
        .proposal-cover-v2 .pc2-logo {
          width: 140px;
          height: auto;
        }
        .proposal-cover-v2 .pc2-uni-sub {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          color: #132238;
        }
        .proposal-cover-v2 .pc2-section {
          width: 100%;
        }
        .proposal-cover-v2 .pc2-section-title {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #006B54;
          margin-bottom: 10px;
        }
        .proposal-cover-v2 .pc2-members-grid {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          width: 100%;
        }
        .proposal-cover-v2 .pc2-member-card {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-left: 3.5px solid #006B54;
          border-radius: 8px;
          padding: 8px 14px;
          min-width: 210px;
          flex: 1 1 calc(50% - 10px);
          max-width: 280px;
          text-align: left;
        }
        .proposal-cover-v2 .pc2-member-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
        }
        .proposal-cover-v2 .pc2-member-id {
          font-size: 12px;
          font-weight: 600;
          color: #475569;
          margin-top: 2px;
        }
        .proposal-cover-v2 .pc2-teacher-card {
          display: inline-block;
          min-width: 320px;
          max-width: 440px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-top: 3px solid #132238;
          border-radius: 10px;
          padding: 12px 24px;
        }
        .proposal-cover-v2 .pc2-teacher-name {
          font-size: 16px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 3px;
        }
        .proposal-cover-v2 .pc2-teacher-meta {
          font-size: 12.5px;
          font-weight: 500;
          color: #334155;
          line-height: 1.4;
        }
        .proposal-cover-v2 .pc2-course-bar {
          width: 100%;
          display: flex;
          justify-content: center;
          gap: 24px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 18px;
        }
        .proposal-cover-v2 .pc2-course-item {
          font-size: 12.5px;
          color: #1e293b;
        }
        .proposal-cover-v2 .pc2-course-label {
          font-weight: 800;
          color: #006B54;
          text-transform: uppercase;
          font-size: 10.5px;
          letter-spacing: 0.6px;
          display: block;
        }
        .proposal-cover-v2 .pc2-course-val {
          font-weight: 700;
          font-size: 13.5px;
        }
        .proposal-cover-v2 .pc2-bottom {
          width: 100%;
          flex-shrink: 0;
        }
        .proposal-cover-v2 .pc2-campus-img {
          width: 100%;
          height: 14mm;
          object-fit: cover;
          display: block;
          opacity: 0.9;
        }
        .proposal-cover-v2 .pc2-gold-stripe {
          height: 3mm;
          background: linear-gradient(90deg, #D4AF37 0%, #c9a120 60%, #D4AF37 100%);
        }
        .proposal-cover-v2 .pc2-footer-bar {
          background: linear-gradient(90deg, #006B54 0%, #132238 100%);
          padding: 5px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .proposal-cover-v2 .pc2-footer-text {
          color: rgba(255, 255, 255, 0.72);
          font-size: 8px;
          letter-spacing: 0.5px;
        }
        .proposal-cover-v2 .pc2-footer-url {
          color: #D4AF37;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 0.4px;
        }

        @media print {
          .proposal-cover-v2 .pc2-page {
            width: 210mm;
            height: 296mm !important;
            max-height: 296mm !important;
            min-height: 296mm !important;
            margin: 0 !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      <div className="pc2-page">
        <div className="pc2-top-bar" />
        <div className="pc2-left-accent" />

        <div className="pc2-content">
          {/* 1. Proposal Heading & 2. Title */}
          <div style={{ width: '100%' }}>
            <div className="pc2-badge">{heading}</div>
            <div className="pc2-title-card">
              <div className="pc2-title-kicker">Title</div>
              <div className="pc2-title-text">{proposalTitle || '[Proposal Title]'}</div>
            </div>
          </div>

          {/* 3. IIUC Logo */}
          <div className="pc2-logo-block">
            <img src={logoImg} alt="IIUC Logo" className="pc2-logo" />
            <div className="pc2-uni-sub">
              {universityName || 'International Islamic University Chittagong'}
            </div>
          </div>

          {/* 4. Team Members */}
          <div className="pc2-section">
            <div className="pc2-section-title">Team Members</div>
            <div className="pc2-members-grid">
              {members.map((member, idx) => (
                <div key={idx} className="pc2-member-card">
                  <div className="pc2-member-name">
                    {member.name || `[Member ${idx + 1} Name]`}
                  </div>
                  <div className="pc2-member-id">ID: {member.id || '[ID]'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Submitted To */}
          <div className="pc2-section">
            <div className="pc2-section-title">Submitted To</div>
            <div className="pc2-teacher-card">
              <div className="pc2-teacher-name">{teacherName || '[Teacher Name]'}</div>
              <div className="pc2-teacher-meta">
                {designationLine || '[Designation, Department]'}
              </div>
              <div className="pc2-teacher-meta">
                {universityName || 'International Islamic University Chittagong'}
              </div>
            </div>
          </div>

          {/* 6. Course Code & Course Title */}
          <div className="pc2-course-bar">
            <div className="pc2-course-item">
              <span className="pc2-course-label">Course Code</span>
              <span className="pc2-course-val">{courseCode || '[Course Code]'}</span>
            </div>
            <div className="pc2-course-item">
              <span className="pc2-course-label">Course Title</span>
              <span className="pc2-course-val">{courseTitle || '[Course Title]'}</span>
            </div>
          </div>
        </div>

        <div className="pc2-bottom">
          <img src={footerImg} alt="IIUC Campus" className="pc2-campus-img" />
          <div className="pc2-gold-stripe" />
          <div className="pc2-footer-bar">
            <span className="pc2-footer-text">IIUC ACADEMIC COVER PAGE PLATFORM</span>
            <span className="pc2-footer-url">https://iiuccoverpage.vercel.app</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalCoverV2;
