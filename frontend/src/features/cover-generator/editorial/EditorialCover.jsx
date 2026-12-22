import React from 'react';
import logoImg from '../../../Image/logo.png';
import varsityNameImg from '../../../Image/varsitityName.png';
import footerImg from '../../../Image/footer.png';
import { val } from './text';

/**
 * Shared shell for the "Editorial" V2 covers (assignment, lab report, …).
 *
 * The shell owns everything the covers have in common: the double frame, the
 * vertical spine with the document type, the IIUC masthead, the
 * "submitted to / submitted by" band, the date and remark row, and the campus
 * strip. Each cover passes its own middle section as children.
 *
 * Built at true A4 (210 × 296 mm) in mm units, using only CSS that
 * html2canvas renders faithfully (no clip-path, masks or writing-mode),
 * with light ink coverage so it prints well in black and white.
 */

const STYLES = `
  .ed-cover * { margin: 0; padding: 0; box-sizing: border-box; }
  .ed-cover {
    --navy: #1a1a50; --green: #006A4E; --gold: #C9A227; --ink: #111827; --muted: #4b5563; --rule: #cbd5e1;
    font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif;
    color: var(--ink);
  }
  .ed-cover .page {
    width: 210mm; height: 296mm; min-height: 296mm; max-height: 296mm;
    background: #fff; position: relative; overflow: hidden; margin: 0 auto;
    page-break-after: avoid;
  }

  /* Double frame */
  .ed-cover .frame-outer { position: absolute; top: 8mm; right: 8mm; bottom: 12mm; left: 8mm; border: 0.6mm solid var(--navy); }
  .ed-cover .frame-inner { position: absolute; top: 1.6mm; right: 1.6mm; bottom: 1.6mm; left: 1.6mm; border: 0.25mm solid var(--navy); display: flex; overflow: hidden; }

  /* Spine */
  .ed-cover .spine { width: 15mm; flex-shrink: 0; position: relative; border-right: 0.25mm solid var(--navy); background: #f3f8f6; }
  .ed-cover .spine-word {
    position: absolute; left: 50%; top: 60%; width: 160mm; height: 9mm; margin-left: -80mm; margin-top: -4.5mm;
    transform: rotate(-90deg); text-align: center; line-height: 9mm; white-space: nowrap;
    font-weight: 800; font-size: 14pt; letter-spacing: 0.6em; color: var(--green);
  }
  .ed-cover .spine-mark { position: absolute; left: 50%; top: 9mm; width: 0.5mm; height: 30mm; margin-left: -0.25mm; background: var(--gold); }
  .ed-cover .spine-mark.end { top: auto; bottom: 9mm; }

  /* Main column */
  .ed-cover .main { flex: 1; position: relative; display: flex; flex-direction: column; padding: 9mm 11mm 0 11mm; }
  .ed-cover .watermark { position: absolute; left: 50%; top: 86mm; width: 112mm; margin-left: -56mm; opacity: 0.05; pointer-events: none; }

  .ed-cover .masthead { display: flex; align-items: center; gap: 5mm; position: relative; }
  .ed-cover .masthead .crest { width: 17mm; height: auto; }
  .ed-cover .masthead .nameplate { width: 112mm; height: auto; }
  .ed-cover .rules { margin-top: 5mm; position: relative; }
  .ed-cover .rules .r1 { height: 0.6mm; background: var(--green); }
  .ed-cover .rules .r2 { height: 0.25mm; background: var(--gold); margin-top: 0.8mm; width: 46mm; }

  .ed-cover .label {
    font-size: 7.5pt; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted);
  }

  /* Middle section building blocks */
  .ed-cover .body { position: relative; margin-bottom: 8mm; }
  .ed-cover .course { margin-top: 20mm; position: relative; }
  .ed-cover .course-code { margin-top: 2mm; font-size: 34pt; line-height: 1.05; font-weight: 800; letter-spacing: -0.01em; color: var(--navy); }
  .ed-cover .course-title { margin-top: 1.5mm; font-size: 15pt; font-weight: 600; color: var(--ink); line-height: 1.3; }
  .ed-cover .serif-title {
    margin-top: 2mm; font-family: Georgia, 'Times New Roman', Times, serif; font-style: italic; font-weight: 700;
    line-height: 1.2; color: var(--ink); overflow-wrap: anywhere;
  }
  .ed-cover .topic { margin-top: 16mm; position: relative; padding-left: 5mm; border-left: 0.8mm solid var(--green); }

  /* Submitted to / by */
  .ed-cover .parties { margin-top: auto; position: relative; display: flex; border-top: 0.25mm solid var(--navy); border-bottom: 0.25mm solid var(--rule); }
  .ed-cover .party { flex: 1; padding: 7mm 0 7.5mm 0; }
  .ed-cover .party + .party { border-left: 0.25mm solid var(--rule); padding-left: 7mm; }
  .ed-cover .party:first-child { padding-right: 7mm; }
  .ed-cover .person { margin-top: 3mm; font-size: 14pt; font-weight: 800; line-height: 1.25; color: var(--navy); }
  .ed-cover .person-sub { margin-top: 1.2mm; font-size: 10pt; line-height: 1.45; color: var(--ink); }
  .ed-cover .facts { margin-top: 3mm; width: 100%; border-collapse: collapse; }
  .ed-cover .facts td { padding: 1.1mm 0; font-size: 10pt; vertical-align: top; border-bottom: 0.2mm dotted var(--rule); }
  .ed-cover .facts tr:last-child td { border-bottom: 0; }
  .ed-cover .facts td.k { width: 26mm; font-size: 7.5pt; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); padding-top: 1.6mm; }
  .ed-cover .facts td.v { font-weight: 700; }

  /* Dates and remark */
  .ed-cover .closing { display: flex; align-items: stretch; justify-content: space-between; gap: 8mm; padding: 7mm 0 7mm 0; position: relative; }
  .ed-cover .dates { display: flex; flex-direction: column; justify-content: flex-start; }
  .ed-cover .date + .date { margin-top: 3.5mm; }
  .ed-cover .date-value { margin-top: 2mm; font-size: 15pt; font-weight: 800; color: var(--navy); letter-spacing: 0.02em; }
  .ed-cover .dates.two .date-value { margin-top: 1mm; font-size: 12.5pt; }
  .ed-cover .date-line { margin-top: 1.5mm; width: 48mm; height: 0.25mm; background: var(--navy); }
  .ed-cover .dates.two .date-line { margin-top: 1mm; }
  .ed-cover .remark { width: 70mm; border: 0.3mm solid var(--navy); padding: 2.2mm 3mm 2mm 3mm; }
  .ed-cover .remark .line { height: 0; border-bottom: 0.2mm solid var(--rule); margin-top: 6mm; }
  .ed-cover .remark .sig { margin-top: 1.5mm; text-align: right; font-size: 6.5pt; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }

  .ed-cover .campus { position: relative; height: 27mm; margin: 0 -11mm; }
  .ed-cover .campus img { width: 100%; height: 100%; object-fit: cover; object-position: center 70%; display: block; }
  .ed-cover .campus .fade { position: absolute; left: 0; right: 0; top: 0; height: 9mm; background: linear-gradient(to bottom, #ffffff, rgba(255,255,255,0)); }

  .ed-cover .site { position: absolute; left: 0; right: 0; bottom: 4.5mm; text-align: center; font-size: 7pt; letter-spacing: 0.12em; color: #9ca3af; font-family: 'Inter', Arial, sans-serif; }

  @media print {
    .ed-cover .page { margin: 0 !important; page-break-after: avoid !important; page-break-before: avoid !important; }
    .ed-cover * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
`;

/**
 * @param {string} spineWord  Document type printed on the spine, e.g. "ASSIGNMENT".
 * @param {object} data       Cover form data (teacher and student fields).
 * @param {Array<[string, string]>} dates  [label, formatted date] pairs; one or two.
 * @param {string} extraStyles Cover-specific CSS, scoped under `.ed-cover`.
 */
export const EditorialCover = ({ spineWord, data, dates, extraStyles = '', children }) => {
  const studentRows = [
    ['ID No', val(data?.studentId, '[STUDENT_ID]')],
    ['Semester', val(data?.semester, '[SEMESTER]')],
    ['Section', val(data?.section, '[SECTION]')],
    ['Department', val(data?.studentDept, '[DEPARTMENT]')],
  ];

  return (
    <div className="ed-cover">
      <style>{STYLES + extraStyles}</style>

      <div className="page">
        <div className="frame-outer">
          <div className="frame-inner">
            <div className="spine">
              <div className="spine-mark" />
              <div className="spine-word">{spineWord}</div>
              <div className="spine-mark end" />
            </div>

            <div className="main">
              <img src={logoImg} alt="" className="watermark" />

              <div className="masthead">
                <img src={logoImg} alt="IIUC Logo" className="crest" />
                <img src={varsityNameImg} alt="International Islamic University Chittagong" className="nameplate" />
              </div>
              <div className="rules">
                <div className="r1" />
                <div className="r2" />
              </div>

              <div className="body">{children}</div>

              <div className="parties">
                <div className="party">
                  <div className="label">Submitted to</div>
                  <div className="person">{val(data?.teacherName, 'Teacher Name')}</div>
                  <div className="person-sub">
                    {val(data?.teacherDesignation, 'Designation')}
                    <br />
                    {val(data?.teacherDept, 'Department')}
                  </div>
                </div>
                <div className="party">
                  <div className="label">Submitted by</div>
                  <div className="person">{val(data?.studentName, '[STUDENT_NAME]')}</div>
                  <table className="facts">
                    <tbody>
                      {studentRows.map(([k, v]) => (
                        <tr key={k}>
                          <td className="k">{k}</td>
                          <td className="v">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="closing">
                <div className={`dates${dates.length > 1 ? ' two' : ''}`}>
                  {dates.map(([label, value]) => (
                    <div className="date" key={label}>
                      <div className="label">{label}</div>
                      <div className="date-value">{value || '\u00A0'}</div>
                      <div className="date-line" />
                    </div>
                  ))}
                </div>
                <div className="remark">
                  <div className="label">Remark</div>
                  <div className="line" />
                  <div className="line" />
                  <div className="sig">Signature</div>
                </div>
              </div>

              <div className="campus">
                <img src={footerImg} alt="IIUC campus" />
                <div className="fade" />
              </div>
            </div>
          </div>
        </div>
        <div className="site">iiuccoverpage.vercel.app</div>
      </div>
    </div>
  );
};

export default EditorialCover;
