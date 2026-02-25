// cypress/support/calendarHelper.js

export const selectDateFromCalendar = (dateString) => {
  const [month, day, year] = dateString.split("/");
  const targetYear = `20${year}`; // Convert to full year
  const targetMonth = parseInt(month, 10) - 1; // Zero-based index

  // Open the calendar
  cy.get(".p-calendar > .p-button").click();

  // Navigate to the correct year and month if necessary
  cy.get(".p-calendar-title").then(($title) => {
    const currentYear = $title.text().match(/\d{4}/)[0];
    const currentMonth = $title.text().match(/(\w+)/)[0];

    // Navigate to the correct year
    while (currentYear !== targetYear) {
      cy.get(".p-calendar-next").click(); // or use .p-calendar-prev if you need to go back
    }

    // Navigate to the correct month
    if (
      currentMonth !==
      new Date(targetYear, targetMonth).toLocaleString("default", {
        month: "long",
      })
    ) {
      cy.get(".p-calendar-next").click(); // Adjust to go to the correct month if necessary
    }
  });

  // Select the specific day
  cy.get(
    `.p-calendar-date[data-month="${targetMonth}"][data-date="${day}"]`
  ).click();
};
