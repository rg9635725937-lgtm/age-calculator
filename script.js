document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('age-form');
    const dayInput = document.getElementById('day');
    const monthInput = document.getElementById('month');
    const yearInput = document.getElementById('year');

    const resYears = document.getElementById('res-years');
    const resMonths = document.getElementById('res-months');
    const resDays = document.getElementById('res-days');

    const inputs = [
        { el: dayInput, errorId: 'error-day', name: 'Day' },
        { el: monthInput, errorId: 'error-month', name: 'Month' },
        { el: yearInput, errorId: 'error-year', name: 'Year' }
    ];

    // Current date reference point
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();

    function validateDate(day, month, year) {
        let isValid = true;

        // Reset errors
        inputs.forEach(input => {
            const group = input.el.closest('.input-group');
            group.classList.remove('invalid');
            document.getElementById(input.errorId).textContent = '';
        });

        // Basic check for empty
        inputs.forEach(input => {
            if (!input.el.value) {
                showError(input.el, 'This field is required');
                isValid = false;
            }
        });

        if (!isValid) return false;

        // Number validation
        if (day < 1 || day > 31) {
            showError(dayInput, 'Must be a valid day');
            isValid = false;
        }
        if (month < 1 || month > 12) {
            showError(monthInput, 'Must be a valid month');
            isValid = false;
        }
        if (year > currentYear) {
            showError(yearInput, 'Must be in the past');
            isValid = false;
        }

        // Validity of specific date (e.g. leap years, 30-day months)
        if (isValid) {
            const dateObj = new Date(year, month - 1, day);
            if (dateObj.getFullYear() !== year || dateObj.getMonth() + 1 !== month || dateObj.getDate() !== day) {
                showError(dayInput, 'Must be a valid date');
                isValid = false;
            } else if (dateObj > currentDate) {
                showError(yearInput, 'Must be in the past');
                isValid = false;
            }
        }

        return isValid;
    }

    function showError(inputEl, message) {
        const group = inputEl.closest('.input-group');
        group.classList.add('invalid');
        const errorSpan = group.querySelector('.error-msg');
        errorSpan.textContent = message;
    }

    function calculateAge(day, month, year) {
        let years = currentYear - year;
        let months = currentMonth - month;
        let days = currentDay - day;

        if (days < 0) {
            months -= 1;
            // Get days in previous month
            const prevMonthDate = new Date(currentYear, currentMonth - 1, 0);
            days += prevMonthDate.getDate();
        }

        if (months < 0) {
            years -= 1;
            months += 12;
        }

        return { years, months, days };
    }

    function animateValue(element, start, end, duration) {
        if (start === end) {
            element.textContent = end;
            return;
        }

        const range = end - start;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            const currentVal = Math.round(start + (range * easeProgress));
            element.textContent = currentVal;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const day = parseInt(dayInput.value);
        const month = parseInt(monthInput.value);
        const year = parseInt(yearInput.value);

        if (validateDate(day, month, year)) {
            // Disable button during fetch
            const btn = form.querySelector('.calc-btn');
            btn.style.opacity = '0.5';
            btn.style.pointerEvents = 'none';

            try {
                const response = await fetch('/api/calculate-age', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ day, month, year })
                });

                if (response.ok) {
                    const targetAge = await response.json();

                    // Add a small delay for a smoother feel
                    setTimeout(() => {
                        const currentYears = parseInt(resYears.textContent) || 0;
                        const currentMonths = parseInt(resMonths.textContent) || 0;
                        const currentDays = parseInt(resDays.textContent) || 0;

                        animateValue(resYears, currentYears, targetAge.years, 1000);

                        setTimeout(() => {
                            animateValue(resMonths, currentMonths, targetAge.months, 800);
                        }, 150);

                        setTimeout(() => {
                            animateValue(resDays, currentDays, targetAge.days, 800);
                        }, 300);

                    }, 100);
                } else {
                    console.error('Server error');
                }
            } catch (err) {
                console.error('Fetch error:', err);
            } finally {
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
            }
        } else {
            // Reset to dash if invalid
            resYears.textContent = '--';
            resMonths.textContent = '--';
            resDays.textContent = '--';
        }
    });

    // Auto-focus on next input when filled
    inputs.forEach((input, index) => {
        input.el.addEventListener('input', function () {
            if (this.value.length === this.maxLength || (this.id === 'year' && this.value.length === 4)) {
                if (index < inputs.length - 1) {
                    inputs[index + 1].el.focus();
                }
            }
            // Clear error on interact
            const group = this.closest('.input-group');
            if (group.classList.contains('invalid')) {
                group.classList.remove('invalid');
                document.getElementById(input.errorId).textContent = '';
            }
        });
    });
});
