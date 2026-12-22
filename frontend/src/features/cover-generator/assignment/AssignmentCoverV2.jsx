import React from 'react';
import { EditorialCover } from '../editorial/EditorialCover';
import { val, fitSize } from '../editorial/text';
import { formatCoverDate } from '../../../utils/formatCoverDate';

/**
 * Assignment Cover — Version 2 ("Editorial").
 * Course code as the lead, the topic set as an italic headline.
 */

// Long topics step down in size so they never push the layout off the page.
const TOPIC_STEPS = [[45, '28pt'], [75, '23pt'], [110, '20pt'], [Infinity, '17pt']];

export const AssignmentCoverV2 = ({ data }) => {
  const topic = val(data?.assignmentTitle, '[TOPIC_NAME]');

  return (
    <EditorialCover
      spineWord="ASSIGNMENT"
      data={data}
      dates={[['Date of submission', formatCoverDate(data?.submissionDate)]]}
    >
      <div className="course">
        <div className="label">Course</div>
        <div className="course-code">{val(data?.courseCode, '[COURSE_CODE]')}</div>
        <div className="course-title">{val(data?.courseTitle, '[COURSE_TITLE]')}</div>
      </div>

      <div className="topic">
        <div className="label">Topic</div>
        <div className="serif-title" style={{ fontSize: fitSize(topic, TOPIC_STEPS) }}>{topic}</div>
      </div>
    </EditorialCover>
  );
};

export default AssignmentCoverV2;
