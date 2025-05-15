// utils/time.js
export default function formatTimestamp(submissionDate, currentDate = new Date()) {
    const diffinMS = currentDate - submissionDate;
    const diffinSeconds = Math.floor(diffinMS / 1000);
    if (diffinSeconds < 60) {
      return `${diffinSeconds} seconds ago`;
    }
    const diffinMinutes = Math.floor(diffinSeconds / 60);
    if (diffinMinutes < 60) {
      return `${diffinMinutes} minutes ago`;
    }
    const diffinHours = Math.floor(diffinMinutes / 60);
    if (diffinHours < 24) {
      return `${diffinHours} hours ago`;
    }
    const diffinDays = Math.floor(diffinHours / 24);
    if (diffinDays < 30) {
      return `${diffinDays} days ago`;
    }
    const diffinMonths = Math.floor(diffinDays / 30);
    if (diffinMonths < 12) {
      return `${diffinMonths} month(s) ago`;
    }
    const diffinYears = Math.floor(diffinMonths / 12);
    return `${diffinYears} year(s) ago`;
  }
  