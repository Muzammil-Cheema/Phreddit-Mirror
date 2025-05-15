import React from 'react';
import formatTimeStamp from '../utils/time.js';

const TimeStamp = ({date}) => {
    const submissionDate = new Date(date);
    return <span>{formatTimeStamp(submissionDate)}</span>;
};
export default TimeStamp;