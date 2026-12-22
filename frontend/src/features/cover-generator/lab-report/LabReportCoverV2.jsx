import React from 'react';
import { EditorialCover } from '../editorial/EditorialCover';
import { val, fitSize } from '../editorial/text';
import { formatCoverDate } from '../../../utils/formatCoverDate';

/**
 * Lab Report Cover — Version 2 ("Editorial").
 * Same shell as the assignment V2; the experiment number sits in a boxed
 * numeral beside the experiment name, which is set as the headline.
 */

const NAME_STEPS = [[40, '25pt'], [70, '21pt'], [105, '18pt'], [Infinity, '15.5pt']];
const NUMBER_STEPS = [[3, '38pt'], [6, '24pt'], [12, '15pt'], [Infinity, '11pt']];

const LAB_STYLES = `
  .ed-cover .course.lab { margin-top: 16mm; }
  .ed-cover .course.lab .course-code { font-size: 28pt; }
  .ed-cover .course.lab .course-title { font-size: 14pt; }

  .ed-cover .experiment { margin-top: 13mm; display: flex; align-items: stretch; position: relative; }
  .ed-cover .exp-no {
    width: 34mm; flex-shrink: 0; border: 0.35mm solid var(--navy); background: #ffffff;
    padding: 3mm 2mm 3.5mm 2mm; text-align: center; display: flex; flex-direction: column; justify-content: center;
  }
  .ed-cover .exp-no .label { letter-spacing: 0.18em; }
  .ed-cover .exp-num { margin-top: 1.5mm; font-weight: 800; line-height: 1.05; color: var(--navy); word-break: break-word; }
  .ed-cover .exp-name { flex: 1; min-width: 0; margin-left: 6mm; padding-left: 5mm; border-left: 0.8mm solid var(--green); display: flex; flex-direction: column; justify-content: center; }
`;

export const LabReportCoverV2 = ({ data }) => {
  const number = val(data?.experimentNo, '[EXP_NO]');
  const name = val(data?.experimentName, '[EXPERIMENT NAME]');

  const dates = [];
  if (data?.includeExperimentDate && data?.experimentDate) {
    dates.push(['Date of experiment', formatCoverDate(data.experimentDate)]);
  }
  dates.push(['Date of submission', formatCoverDate(data?.submissionDate)]);

  return (
    <EditorialCover spineWord="LAB REPORT" data={data} dates={dates} extraStyles={LAB_STYLES}>
      <div className="course lab">
        <div className="label">Course</div>
        <div className="course-code">{val(data?.courseCode, '[COURSE_CODE]')}</div>
        <div className="course-title">{val(data?.courseTitle, '[COURSE_TITLE]')}</div>
      </div>

      <div className="experiment">
        <div className="exp-no">
          <div className="label">Experiment</div>
          <div className="exp-num" style={{ fontSize: fitSize(number, NUMBER_STEPS) }}>{number}</div>
        </div>
        <div className="exp-name">
          <div className="label">Experiment name</div>
          <div className="serif-title" style={{ fontSize: fitSize(name, NAME_STEPS) }}>{name}</div>
        </div>
      </div>
    </EditorialCover>
  );
};

export default LabReportCoverV2;
