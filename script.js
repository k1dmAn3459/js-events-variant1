document.addEventListener('DOMContentLoaded', () => {
    // --- Утиліта Debounce ---
    const debounce = (fn, delay = 300) => {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn.apply(null, args), delay);
        };
    };

    // --- Частина 1: Live Валідація Форми ---
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');

    const fields = {
        name: { elem: document.getElementById('name'), isValid: false, validate: val => val.trim().length >= 2, errorMsg: "Ім'я має містити щонайменше 2 символи." },
        email: { elem: document.getElementById('email'), isValid: false, validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), errorMsg: "Введіть коректний email." },
        phone: { elem: document.getElementById('phone'), isValid: false, validate: val => /^\+380\d{9}$/.test(val.trim()), errorMsg: "Формат: +380 та 9 цифр." },
        message: { elem: document.getElementById('message'), isValid: false, validate: val => val.trim().length >= 20 && val.trim().length <= 500, errorMsg: "Повідомлення має містити від 20 до 500 символів." }
    };

    const updateProgress = () => {
        const totalFields = Object.keys(fields).length;
        const validFieldsCount = Object.values(fields).filter(f => f.isValid).length;
        const percentage = (validFieldsCount / totalFields) * 100;
        
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = Math.round(percentage);
        submitBtn.disabled = percentage !== 100;
    };

    const handleValidation = (fieldName, value) => {
        const field = fields[fieldName];
        const elem = field.elem;
        const errorContainer = document.getElementById(`${fieldName}Error`);
        
        field.isValid = field.validate(value);

        if (value.trim() === "") {
            elem.classList.remove('valid', 'invalid');
            elem.removeAttribute('aria-invalid');
            errorContainer.textContent = "";
            field.isValid = false;
        } else if (field.isValid) {
            elem.classList.remove('invalid');
            elem.classList.add('valid');
            elem.setAttribute('aria-invalid', 'false');
            errorContainer.textContent = "";
        } else {
            elem.classList.remove('valid');
            elem.classList.add('invalid');
            elem.setAttribute('aria-invalid', 'true');
            errorContainer.textContent = field.errorMsg;
        }
        updateProgress();
    };

    // Event Delegation для форми (відслідковуємо події input на формі)
    form.addEventListener('input', debounce((e) => {
        if (fields[e.target.name]) {
            handleValidation(e.target.name, e.target.value);
        }
    }, 300));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!submitBtn.disabled) {
            alert('Форму успішно відправлено!');
            form.reset();
            Object.values(fields).forEach(f => {
                f.isValid = false;
                f.elem.classList.remove('valid', 'invalid');
            });
            updateProgress();
        }
    });

    // --- Частина 2: Real-time Пошук ---
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    // Масив з 30+ елементів (edge case: обробка спецсимволів у пошуку)
    const database = [
        "Олександр Коваленко", "Марія Іванова", "Дмитро Петренко", "Анна Сидоренко", "Андрій Мельник",
        "Олена Шевченко", "Максим Ткаченко", "Юлія Кравченко", "Сергій Бойко", "Наталія Олійник",
        "Віталій Мороз", "Ірина Марченко", "Артем Лисенко", "Тетяна Руденко", "Євген Савченко",
        "Катерина Павленко", "Володимир Гаврилюк", "Світлана Харченко", "Михайло Кліменко", "Оксана Пономаренко",
        "Ігор Степаненко", "Вікторія Захарова", "Роман Романенко", "Дарина Панченко", "Олег Василенко",
        "Аліна Карпенко", "Богдан Ніколаєнко", "Валерія Хоменко", "Тарас Яковенко", "Яна Гончаренко",
        "Денис Макаренко", "Анастасія Федоренко"
    ];

    const escapeRegExp = (string) => {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Запобігає поломці регулярного виразу
    };

    const renderResults = (query) => {
        searchResults.innerHTML = '';
        
        if (!query.trim()) {
            searchResults.innerHTML = '<li class="empty-state">Введіть запит для пошуку</li>';
            return;
        }

        const filtered = database.filter(item => item.toLowerCase().includes(query.toLowerCase()));

        if (filtered.length === 0) {
            searchResults.innerHTML = '<li class="empty-state" role="status">Не знайдено</li>';
            return;
        }

        const safeQuery = escapeRegExp(query);
        const regex = new RegExp(`(${safeQuery})`, 'gi');

        filtered.forEach(item => {
            const li = document.createElement('li');
            li.tabIndex = 0; // Для keyboard navigation
            li.innerHTML = item.replace(regex, '<mark>$1</mark>');
            searchResults.appendChild(li);
        });
    };

    searchInput.addEventListener('input', debounce((e) => {
        renderResults(e.target.value);
    }, 300));

    // Event Delegation для кліку по результатах пошуку
    searchResults.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (li && !li.classList.contains('empty-state')) {
            searchInput.value = li.textContent;
            renderResults(""); // Очистити результати після вибору
        }
    });

    // Підтримка клавіатури (Enter) для результатів
    searchResults.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const li = e.target.closest('li');
            if (li && !li.classList.contains('empty-state')) {
                searchInput.value = li.textContent;
                renderResults("");
            }
        }
    });
});