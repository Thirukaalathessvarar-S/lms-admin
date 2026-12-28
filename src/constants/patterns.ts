// name@domain.tld , yup's own email check lets a@b through
export const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// a google meet or zoom link , the backend takes no other meeting link
export const meetingPattern = /^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us)\//i;
