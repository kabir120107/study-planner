import { SubjectCourse } from "../types/study";

export function getDaysUntilDue(dueDateIso: string, referenceDateIso = "2026-10-12"): number {
  const ref = new Date(`${referenceDateIso}T09:00:00`);
  const due = new Date(`${dueDateIso}T23:59:59`);
  const diffMs = due.getTime() - ref.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function generateIcsCalendar(courses: SubjectCourse[], studentName: string): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cadence Minimalist Study Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  courses.forEach((course) => {
    const cleanDate = course.dueDate.replace(/-/g, "");
    const pendingTasks = course.tasks
      .filter((t) => t.status !== "Completed")
      .map((t) => `- [${t.priority}] ${t.title} (${t.estimatedMinutes}m)`)
      .join("\\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:cadence-${course.id}@cadence.study`,
      `DTSTAMP:20261010T080000Z`,
      `DTSTART:${cleanDate}T090000`,
      `DTEND:${cleanDate}T120000`,
      `SUMMARY:[Dedicated Study] ${course.code}: ${course.name}`,
      `DESCRIPTION:Student: ${studentName}\\nDedicated Day: ${course.assignedDay} (Single Day Only)\\nDue Date: ${course.dueDate}\\nTasks:\\n${pendingTasks || "All tasks completed"}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT24H",
      "ACTION:DISPLAY",
      `DESCRIPTION:Deadline Alert: ${course.code} (${course.name}) is due on ${course.dueDate}`,
      "END:VALARM",
      "END:VEVENT"
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcsFile(courses: SubjectCourse[], studentName: string) {
  const icsContent = generateIcsCalendar(courses, studentName);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "cadence_single_day_schedule.ics");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
