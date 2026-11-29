# REDESIGN

Week 2 assessment: starter app redesign.

## What I changed and why

**Styling**
- Moved all inline styles from `App.jsx` into `App.css`, so the markup is easier to read and styles live in one place.
- Applied the group design: a cream background, a 5 colour palette (`#2B2C21`, `#E7BC7F`, `#761D07`, `#F3D20E`, `#6E623F`) set as CSS variables, rounded cards, and pill shaped buttons.

**Layout**
- Added four summary cards: Total Tasks, In Progress, Overdue and Completed, so progress is clear at a glance.
- Added a Quick Stats panel with a completion rate donut chart and a Completed / Pending legend.
- Replaced the plain table with a styled task list. Priority shows as a coloured badge and each row has edit and delete icons.
- Search sits next to the All / Active / Done filters, so finding and filtering tasks are in one place.

**Features I added beyond the design**
- Add and edit tasks in a modal. The edit modal is prefilled with the task's existing details.
- The priority select is now a custom dropdown.
- A due date is required, so a task can't be created without one. Added an optional due time.
- Due dates and times can't be set in the past. The date picker blocks earlier days, the time picker blocks earlier times today, and the form checks again on save. When editing an already overdue task, its original date and time are still allowed if I leave them unchanged.
- Updated the backend to store `due_time`. The API was ignoring it, so times were never saved. It adds the column to the existing database on startup.
- The due time shows under the date, with a clock icon, whenever a task has one.
- Select all checkbox in the table header to mark every visible task done or not done.
- Overdue tasks get a tinted row, a red edge and an "Overdue" tag, so they stand out without relying on colour alone.
- Removed the user icon from the design because the app has no accounts.

## AI tools and prompts

I used Claude. Main prompts, roughly:
1. "Move the inline styles in App.jsx into an App.css file."
2. "Implement this design in App.jsx and App.css" (with the design screenshot and colour palette), plus my list of changes: modal for adding tasks, custom dropdown, required due date, due time, no user icon, search in place of "View all", select all.
3. "Make the arrangement this way" (with a screenshot of how I wanted the layout).
4. "Make the edit happen in the modal and prefill it. Add a different way to indicate overdue tasks."
5. "Prevent setting date/time in past. Also display set time if it exists."

## How I checked the AI's code

- Ran the app after each change and tested add, edit, complete, delete and filter.
- Tested adding a task with no due date to confirm it is blocked.
- Tested picking a past date, and a past time today, to confirm both are blocked.
- Tested select all with the All, Active and Done filters.
- Checked the edit modal opens with the right values and saves them.
- Read through the code and checked the API calls match the backend.

## One thing AI got wrong

The first version put the Add task button in the page header and the search bar in the Your Tasks header. That did not match the layout I wanted, so I sent a screenshot and asked for it to be rearranged. It now follows my layout.

## What I would do next
 
- Add a loading state and an error message when API requests fail.
- Add a confirmation popup before deleting is done