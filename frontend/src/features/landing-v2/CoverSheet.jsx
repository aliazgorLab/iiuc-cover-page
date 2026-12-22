import React from 'react';
import crest from '../../Image/logo.png';
import namePlate from '../../Image/varsitityName.png';
import campusStrip from '../../Image/footer.png';

/**
 * Miniature, proportion-accurate rendering of an IIUC cover.
 * All sizes are in container units so the sheet scales from a
 * 160px thumbnail to a 440px hero without layout changes.
 */
const Field = ({ id, value, active, caret }) => (
  <span className={`lv2-fill ${active === id ? 'is-active' : ''} ${caret === id ? 'lv2-caret' : ''}`}>
    {value}
  </span>
);

const Rows = ({ rows, active, caret }) => (
  <div className="lv2-sheet-rows">
    {rows.map((r) => (
      <div key={r.id} className="lv2-sheet-row">
        <span>{r.label}</span>
        <span>
          :&nbsp;
          <Field id={r.id} value={r.value} active={active} caret={caret} />
        </span>
      </div>
    ))}
  </div>
);

export const CoverSheet = ({
  variant = 'assignment',
  title = 'ASSIGNMENT',
  course = [],
  teacher,
  student = [],
  members = [],
  active,
  caret,
  className = '',
  style,
}) => {
  return (
    <div className={`lv2-sheet ${className}`} style={style} aria-hidden="true">
      <img src={crest} alt="" className="lv2-sheet-watermark" draggable="false" />
      <div className="lv2-sheet-frame">
        <img src={crest} alt="" className="lv2-sheet-crest" draggable="false" />
        <img src={namePlate} alt="" className="lv2-sheet-name" draggable="false" />
        <div className="lv2-sheet-title">{title}</div>

        {course.length > 0 && <Rows rows={course} active={active} caret={caret} />}

        {variant === 'labIndex' ? (
          <div style={{ width: '100%', marginTop: '3cqw' }}>
            <table className="lv2-sheet-table">
              <thead>
                <tr>
                  <th style={{ width: '9%' }}>No.</th>
                  <th>Experiment Name</th>
                  <th style={{ width: '16%' }}>Date</th>
                  <th style={{ width: '16%' }}>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    <td>{i < 3 ? String(i + 1).padStart(2, '0') : ''}</td>
                    <td>{['Basic I/O', 'Conditionals', 'Loops'][i] || ''}</td>
                    <td />
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          teacher && (
            <div style={{ width: '100%', marginTop: '3.6cqw', textAlign: 'center' }}>
              <div className="lv2-sheet-sub" style={{ marginBottom: '1.4cqw' }}>
                {variant === 'project' || variant === 'proposal' ? 'SUPERVISED BY :' : 'SUBMITTED TO :'}
              </div>
              <div className="lv2-sheet-box">
                <strong>
                  <Field id="teacherName" value={teacher.name} active={active} caret={caret} />
                </strong>
                <Field id="teacherRole" value={teacher.designation} active={active} caret={caret} />
                <br />
                <Field id="teacherDept" value={teacher.dept} active={active} caret={caret} />
              </div>
            </div>
          )
        )}

        {members.length > 0 && (
          <div style={{ width: '100%', marginTop: '3.4cqw' }}>
            <div className="lv2-sheet-sub">SUBMITTED BY :</div>
            <table className="lv2-sheet-table" style={{ marginTop: '1.4cqw' }}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th style={{ width: '30%' }}>ID</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.name}>
                    <td>{m.name}</td>
                    <td>{m.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {student.length > 0 && (
          <div style={{ width: '100%', marginTop: '3.4cqw' }}>
            {variant !== 'labIndex' && <div className="lv2-sheet-sub">SUBMITTED BY :</div>}
            <Rows rows={student} active={active} caret={caret} />
          </div>
        )}
      </div>
      <img src={campusStrip} alt="" className="lv2-sheet-footer" draggable="false" />
    </div>
  );
};

export default CoverSheet;
